import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import AuthForm from './AuthForm'

// 헤더: 제목 + 엑셀 업로드 버튼 + 로그인/로그아웃 영역
export default function Header({ onExcelUpload, user, onLogout }) {
  const [authDialogOpen, setAuthDialogOpen] = useState(false)

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <h1 className="text-xl font-bold text-gray-900">우리 동네 카페 지도</h1>

      <div className="flex items-center gap-2">
        <label className="cursor-pointer rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
          엑셀 업로드
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={onExcelUpload}
          />
        </label>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">{user.email}</span>
            <Button variant="outline" size="sm" onClick={onLogout}>
              로그아웃
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={() => setAuthDialogOpen(true)}>
            로그인
          </Button>
        )}
      </div>

      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>로그인 / 회원가입</DialogTitle>
          </DialogHeader>
          <AuthForm onSuccess={() => setAuthDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </header>
  )
}
