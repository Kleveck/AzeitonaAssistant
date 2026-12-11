import {
  EmailAuthProvider,
  GoogleAuthProvider,
  getAdditionalUserInfo,
  linkWithCredential,
  linkWithPopup,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth"
import { auth, firebaseEnabled } from "./firebase"

let pendingSignIn = null

// Espera que a sessão guardada seja restaurada antes de criar um utilizador anónimo novo,
// e partilha o mesmo pedido entre chamadas simultâneas.
export async function getCurrentUser() {
  if (!firebaseEnabled) throw new Error("O Firebase não está configurado.")
  await auth.authStateReady()
  if (auth.currentUser) return auth.currentUser

  pendingSignIn ??= signInAnonymously(auth)
    .then((credential) => credential.user)
    .finally(() => {
      pendingSignIn = null
    })
  return pendingSignIn
}

// Conta com email ou Google: permite usar os mesmos dados no telemóvel e no browser.
// Ao criar a conta, a sessão anónima é promovida e mantém os dados já guardados.
const authErrors = {
  "auth/invalid-email": "O email não é válido.",
  "auth/missing-email": "Indica o teu email.",
  "auth/missing-password": "Indica a palavra-passe.",
  "auth/weak-password": "A palavra-passe tem de ter pelo menos 6 caracteres.",
  "auth/email-already-in-use": "Já existe uma conta com este email. Entra com ela.",
  "auth/credential-already-in-use": "Já existe uma conta com este email. Entra com ela.",
  "auth/invalid-credential": "Email ou palavra-passe incorretos.",
  "auth/user-not-found": "Email ou palavra-passe incorretos.",
  "auth/wrong-password": "Email ou palavra-passe incorretos.",
  "auth/too-many-requests": "Demasiadas tentativas. Tenta novamente daqui a pouco.",
  "auth/network-request-failed": "Sem ligação à internet.",
  "auth/operation-not-allowed": "Este método de entrada não está ativo no Firebase (Authentication › Sign-in method).",
  "auth/popup-blocked": "O browser bloqueou a janela do Google. Permite pop-ups e tenta outra vez.",
  "auth/account-exists-with-different-credential": "Já existe uma conta com este email. Entra com email e palavra-passe.",
  "auth/unauthorized-domain": "Este endereço não está autorizado no Firebase (Authentication › Settings › Authorized domains).",
}

const cancelledCodes = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]

function friendlyError(error) {
  if (cancelledCodes.includes(error?.code)) return Object.assign(new Error(""), { cancelled: true })
  return new Error(authErrors[error?.code] ?? "Não foi possível concluir. Tenta novamente.")
}

export function hasAccount(user) {
  return Boolean(user && !user.isAnonymous)
}

export function accountLabel(user) {
  return user?.email ?? user?.displayName ?? "a tua conta"
}

export async function createAccount(email, password, name = "") {
  const user = await getCurrentUser()
  try {
    const { user: linked } = await linkWithCredential(user, EmailAuthProvider.credential(email.trim(), password))
    if (name) await updateProfile(linked, { displayName: name }).catch(() => {})
  } catch (error) {
    throw friendlyError(error)
  }
}

export async function signInWithAccount(email, password) {
  await auth.authStateReady()
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password)
  } catch (error) {
    throw friendlyError(error)
  }
}

// Com sessão anónima, tenta ligar a conta Google a essa sessão (mantém os dados).
// Se a conta Google já existir, entra diretamente nela.
// Devolve { name, isNew } para preencher o perfil numa conta nova.
export async function signInWithGoogle() {
  await auth.authStateReady()
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })
  try {
    const current = auth.currentUser
    if (current?.isAnonymous) {
      try {
        const result = await linkWithPopup(current, provider)
        return { name: result.user.displayName ?? "", isNew: true }
      } catch (error) {
        if (error?.code !== "auth/credential-already-in-use") throw error
        const credential = GoogleAuthProvider.credentialFromError(error)
        const result = await signInWithCredential(auth, credential)
        return { name: result.user.displayName ?? "", isNew: false }
      }
    }
    const result = await signInWithPopup(auth, provider)
    return { name: result.user.displayName ?? "", isNew: Boolean(getAdditionalUserInfo(result)?.isNewUser) }
  } catch (error) {
    throw friendlyError(error)
  }
}

export async function resetPassword(email) {
  try {
    auth.languageCode = "pt"
    await sendPasswordResetEmail(auth, email.trim())
  } catch (error) {
    throw friendlyError(error)
  }
}

export async function signOutAccount() {
  await signOut(auth)
}
