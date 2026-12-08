import React from 'react';
import { LogOut, Play, AlertTriangle } from 'lucide-react';

interface QuitConfirmModalProps {
  isOpen: boolean;
  onStay: () => void;
  onQuit: () => void;
}

export const QuitConfirmModal: React.FC<QuitConfirmModalProps> = ({
  isOpen,
  onStay,
  onQuit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onStay}>
      <div
        className="quit-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quit Match Confirmation"
      >
        <div className="quit-icon-orb">
          <AlertTriangle size={30} />
        </div>
        <h2>Quit Current Match?</h2>
        <p>
          Are you sure you want to exit to the Home Lobby? Your current game
          progress on the board will be lost.
        </p>
        <div className="quit-actions">
          <button type="button" className="btn-primary" onClick={onStay}>
            <Play size={16} fill="currentColor" />
            <span>Stay &amp; Play</span>
          </button>
          <button type="button" className="btn-danger-outline" onClick={onQuit}>
            <LogOut size={16} />
            <span>Quit Match</span>
          </button>
        </div>
      </div>
    </div>
  );
};
