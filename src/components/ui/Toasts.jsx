import { Toast } from 'radix-ui'
import { CheckIcon } from '@radix-ui/react-icons'

export function Toasts({ toast, onClose }) {
  return (
    <Toast.Provider duration={3200} swipeDirection="down">
      {toast && (
        <Toast.Root key={toast.id} onOpenChange={(open) => !open && setTimeout(onClose, 200)} className="flex items-center gap-3 rounded-full bg-ivory py-3 pr-6 pl-3 text-ink shadow-[0_12px_40px_#0008] data-[state=closed]:animate-toast-out data-[state=open]:animate-toast">
          <span className="grid size-7 place-items-center rounded-full bg-carpet text-ivory"><CheckIcon /></span>
          <Toast.Title className="font-medium">{toast.text}</Toast.Title>
        </Toast.Root>
      )}
      <Toast.Viewport className="fixed bottom-5 left-1/2 z-50 m-0 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 list-none p-0 outline-none" />
    </Toast.Provider>
  )
}
