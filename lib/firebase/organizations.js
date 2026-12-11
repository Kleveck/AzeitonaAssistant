import { arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, onSnapshot, query, setDoc, updateDoc, where } from "firebase/firestore"
import { getCurrentUser } from "./auth"
import { db } from "./firebase"

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function createCode(length = 8) {
  const values = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(values, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join("")
}

export async function createOrganization(name, memberName) {
  const user = await getCurrentUser()
  const code = createCode()
  try {
    await setDoc(doc(db, "organizations", code), {
      name,
      ownerId: user.uid,
      members: [user.uid],
      memberNames: { [user.uid]: memberName },
      createdAt: Date.now(),
    })
  } catch {
    throw new Error("Não foi possível criar a organização. Verifica a ligação e as regras do Firestore.")
  }
  return code
}

export async function joinOrganization(code, memberName) {
  const user = await getCurrentUser()
  const organizationId = code.trim().toUpperCase()
  try {
    await updateDoc(doc(db, "organizations", organizationId), {
      members: arrayUnion(user.uid),
      [`memberNames.${user.uid}`]: memberName,
    })
  } catch {
    throw new Error("Código inválido ou sem ligação. Confirma o código da organização.")
  }
  return organizationId
}

export async function leaveOrganization(organizationId) {
  const user = await getCurrentUser()
  await updateDoc(doc(db, "organizations", organizationId), {
    members: arrayRemove(user.uid),
    [`memberNames.${user.uid}`]: deleteField(),
  })
}

export function subscribeOrganizations(uid, onChange, onError) {
  const organizationsQuery = query(collection(db, "organizations"), where("members", "array-contains", uid))
  return onSnapshot(
    organizationsQuery,
    (snapshot) => onChange(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }))),
    onError,
  )
}

export function subscribeOrganizationTasks(organizationId, onChange, onError) {
  return onSnapshot(
    collection(db, "organizations", organizationId, "tasks"),
    (snapshot) => onChange(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }))),
    onError,
  )
}

export function saveOrganizationTask(organizationId, taskId, data) {
  return setDoc(doc(db, "organizations", organizationId, "tasks", taskId), data)
}

export function deleteOrganizationTask(organizationId, taskId) {
  return deleteDoc(doc(db, "organizations", organizationId, "tasks", taskId))
}
