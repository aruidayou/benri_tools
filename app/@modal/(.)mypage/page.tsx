import { Modal } from "@/components/Modal";
import { MyPageContent } from "@/components/MyPageContent";

// app/mypage を同じ階層からのクライアント遷移でインターセプトし、
// ポップアップ(モーダル)として表示する。直接URL遷移/リロード時は
// app/mypage/page.tsx が通常ページとして表示される。
export default function InterceptedMyPage() {
  return (
    <Modal>
      <MyPageContent />
    </Modal>
  );
}
