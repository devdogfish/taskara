"use server"

export type FriendData = {
  id: number
  name: string | null
  username: string
  mood: string
  initials: string
  color: string
}

const MOCK_FRIENDS: FriendData[] = [
  { id: 2, name: "Alex Rivera",  username: "alexr",   mood: "great",  initials: "AR", color: "bg-violet-500" },
  { id: 3, name: "Jamie Park",   username: "jampark",  mood: "good",   initials: "JP", color: "bg-sky-500"    },
  { id: 4, name: "Sam Chen",     username: "samchen",  mood: "okay",   initials: "SC", color: "bg-emerald-500"},
  { id: 5, name: "Morgan Lee",   username: "mlee",     mood: "tired",  initials: "ML", color: "bg-rose-400"   },
]

export async function getFriends(): Promise<FriendData[]> {
  return MOCK_FRIENDS
}

export async function searchUsers(query: string): Promise<FriendData[]> {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return MOCK_FRIENDS.filter(
    (f) =>
      f.username.includes(q) ||
      (f.name ?? "").toLowerCase().includes(q)
  )
}

export async function addFriend(_friendId: number): Promise<void> {
  // no-op while DB is unavailable
}
