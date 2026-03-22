"use client"

import { useState, useTransition } from "react"
import { PlusIcon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { type FriendData, searchUsers, addFriend } from "@/lib/friend-actions"

const moodDotColor: Record<string, string> = {
  great:   "bg-emerald-400",
  focused: "bg-violet-400",
  good:    "bg-teal-400",
  okay:    "bg-amber-400",
  tired:   "bg-orange-400",
  drained: "bg-rose-400",
}

function FriendAvatar({ friend }: { friend: FriendData }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className={`relative size-16 rounded-full ${friend.color} flex items-center justify-center text-white text-sm font-bold`}>
        {friend.initials}
        <span
          className={`absolute bottom-0.5 right-0.5 size-3.5 rounded-full border-2 border-background ${moodDotColor[friend.mood] ?? "bg-muted"}`}
        />
      </div>
      <span className="text-xs font-semibold text-foreground">{friend.name ?? friend.username}</span>
      <span className="text-[10px] text-muted-foreground capitalize">{friend.mood}</span>
    </div>
  )
}

export function FriendsSection({ initial }: { initial: FriendData[] }) {
  const [friends, setFriends] = useState(initial)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<FriendData[]>([])
  const [isPending, startTransition] = useTransition()

  function handleSearch(value: string) {
    setQuery(value)
    startTransition(async () => {
      const found = await searchUsers(value)
      setResults(found)
    })
  }

  function handleAdd(user: FriendData) {
    startTransition(async () => {
      await addFriend(user.id)
      setFriends((prev) => [...prev, user])
      setResults((prev) => prev.filter((u) => u.id !== user.id))
    })
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) {
      setQuery("")
      setResults([])
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-bold text-foreground">Friends</span>
      <div className="flex gap-5 flex-wrap">
        {friends.map((friend) => (
          <FriendAvatar key={friend.id} friend={friend} />
        ))}

        <div className="flex flex-col items-center gap-1.5">
          <button
            onClick={() => setOpen(true)}
            className="size-16 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-muted-foreground/50 hover:border-muted-foreground/60 hover:text-muted-foreground/70 transition-colors"
          >
            <PlusIcon className="size-5" />
          </button>
          <span className="text-xs font-semibold text-muted-foreground/60">Add</span>
          <span className="text-[10px] text-muted-foreground/40">friend</span>
        </div>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a friend</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <Input
              placeholder="Search by name or username…"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              autoFocus
            />

            {isPending && (
              <p className="text-xs text-muted-foreground text-center py-2">Searching…</p>
            )}

            {!isPending && query.trim() && results.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-2">No users found.</p>
            )}

            {results.length > 0 && (
              <ul className="flex flex-col divide-y divide-border rounded-lg border overflow-hidden">
                {results.map((user) => (
                  <li key={user.id} className="flex items-center gap-3 px-3 py-2.5">
                    <div className={`size-9 rounded-full ${user.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                      {user.initials}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-semibold text-foreground truncate">{user.name ?? user.username}</span>
                      <span className="text-xs text-muted-foreground">@{user.username}</span>
                    </div>
                    <Button size="sm" onClick={() => handleAdd(user)} disabled={isPending}>
                      Add
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
