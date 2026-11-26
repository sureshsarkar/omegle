import { useState } from 'react';
import { Flag, Ban } from 'lucide-react';
import Modal from './Modal';
import { reportUser, blockUser } from '../services/chatController';

const REASONS = [
  ['nudity', 'Nudity or sexual content'],
  ['harassment', 'Harassment or hate'],
  ['underage', 'Appears to be under 18'],
  ['violence', 'Violence or threats'],
  ['spam', 'Spam or advertising'],
  ['other', 'Something else'],
];

export default function ReportModal({ onClose }) {
  const [reason, setReason] = useState('nudity');
  const [details, setDetails] = useState('');

  const submit = () => { reportUser(reason, details.trim()); onClose(); };
  const block = () => { blockUser(); onClose(); };

  return (
    <Modal title="Report this user" icon={Flag} tone="danger" onClose={onClose}>
      <p className="mb-4 text-sm text-muted">
        Reporting also blocks this person so you are never matched again. Nothing from the video or audio is recorded or sent.
      </p>
      <div className="mb-4 space-y-2">
        {REASONS.map(([val, label]) => (
          <label key={val} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${reason === val ? 'border-brand bg-brand/10' : 'border-line hover:bg-surface2'}`}>
            <input type="radio" name="reason" value={val} checked={reason === val} onChange={() => setReason(val)} className="accent-brand" />
            {label}
          </label>
        ))}
      </div>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value.slice(0, 500))}
        placeholder="Add details (optional)"
        rows={2}
        className="mb-5 w-full resize-none rounded-xl border border-line bg-surface2 p-3 text-sm outline-none focus:border-brand/60"
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <button className="btn-ghost flex-1" onClick={block}><Ban size={16} /> Block only</button>
        <button className="btn-danger flex-1" onClick={submit}><Flag size={16} /> Report & block</button>
      </div>
    </Modal>
  );
}
