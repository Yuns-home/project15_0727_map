import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { supabase } from '../lib/supabaseClient'

// 마커 클릭 시 뜨는 방문 체크 + 한줄 소감 팝업.
// 비로그인 사용자는 카페 정보만 읽고, 체크/소감 입력은 로그인해야 가능하다.
// (UI에서만 막는 것이며, 실제 접근 제어는 Supabase RLS가 담당한다.)
export default function VisitDialog({ cafe, open, onOpenChange, user, onSaved }) {
  const [visited, setVisited] = useState(false)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open || !cafe) return

    setVisited(false)
    setComment('')
    setError(null)

    if (!user) return

    setLoading(true)
    supabase
      .from('visit_notes')
      .select('visited, impression')
      .eq('user_id', user.id)
      .eq('place_name', cafe.name)
      .eq('address', cafe.address)
      .maybeSingle()
      .then(({ data, error: fetchError }) => {
        setLoading(false)
        if (fetchError) {
          setError('기존 소감을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.')
          return
        }
        if (data) {
          setVisited(data.visited)
          setComment(data.impression ?? '')
        }
      })
  }, [open, cafe, user])

  const handleSave = async () => {
    if (!user || !cafe) return

    setSaving(true)
    setError(null)

    const { error: saveError } = await supabase.from('visit_notes').upsert(
      {
        user_id: user.id,
        place_name: cafe.name,
        address: cafe.address,
        lat: cafe.lat,
        lng: cafe.lng,
        visited,
        impression: comment,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,place_name,address' },
    )

    setSaving(false)

    if (saveError) {
      setError('저장에 실패했습니다. 로그인이 풀렸을 수 있어요. 다시 로그인해주세요.')
      return
    }

    onSaved?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{cafe?.name}</DialogTitle>
          <DialogDescription>{cafe?.address}</DialogDescription>
        </DialogHeader>

        {!user && (
          <p className="text-sm text-gray-500">
            방문 체크와 소감을 남기려면 로그인해주세요.
          </p>
        )}

        {user && loading && <p className="text-sm text-gray-500">불러오는 중...</p>}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex items-center gap-2">
          <Checkbox
            id="visited"
            checked={visited}
            disabled={!user || loading}
            onCheckedChange={(checked) => setVisited(checked === true)}
          />
          <Label htmlFor="visited">방문했어요</Label>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="comment">한줄 소감</Label>
          <Textarea
            id="comment"
            placeholder="이 카페에 대한 한줄 소감을 남겨보세요"
            value={comment}
            disabled={!user || loading}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={!user || loading || saving}>
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
