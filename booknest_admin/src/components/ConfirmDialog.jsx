export default function ConfirmDialog({
  open,
  title = 'Xác nhận xoá',
  message,
  confirming = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="presentation">
      <div
        className="dialog-card"
        data-testid="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <h2 id="confirm-dialog-title" className="dialog-title">
          {title}
        </h2>
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button
            type="button"
            data-testid="confirm-no"
            className="btn-secondary"
            disabled={confirming}
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn-danger"
            disabled={confirming}
            onClick={onConfirm}
          >
            {confirming ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
