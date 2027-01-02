import { useMemo } from 'react';
import { computeLineDiff } from '../../utils/diff.js';

const ROW_STYLES = {
  add: 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300',
  remove: 'bg-red-500/12 text-red-800 dark:text-red-300',
  equal: 'text-neutral-700 dark:text-neutral-300',
};

const ROW_PREFIX = {
  add: '+',
  remove: '-',
  equal: ' ',
};

function DiffViewer({ before, after, beforeLabel = 'Previous', afterLabel = 'Current' }) {
  const lines = useMemo(() => computeLineDiff(before, after), [before, after]);
  const added = lines.filter((l) => l.type === 'add').length;
  const removed = lines.filter((l) => l.type === 'remove').length;

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 dark:border-white/10 px-4 py-2 text-xs font-mono">
        <span className="text-neutral-600 dark:text-neutral-400">
          {beforeLabel} <span className="mx-1.5 opacity-50">→</span> {afterLabel}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-emerald-600 dark:text-emerald-400">+{added}</span>
          <span className="text-red-600 dark:text-red-400">-{removed}</span>
        </div>
      </div>

      <div className="max-h-[480px] overflow-auto font-mono text-xs leading-6">
        {lines.map((line) => {
          const rowClass = ROW_STYLES[line.type] || ROW_STYLES.equal;
          const prefix = ROW_PREFIX[line.type] || ' ';
          const lineKey = `${line.type}-${line.oldLine ?? 'n'}-${line.newLine ?? 'n'}`;

          return (
            <div key={lineKey} className={`flex px-3 ${rowClass}`}>
              <span className="w-9 shrink-0 select-none text-right pr-2 opacity-50">
                {line.oldLine ?? ''}
              </span>
              <span className="w-9 shrink-0 select-none text-right pr-3 opacity-50">
                {line.newLine ?? ''}
              </span>
              <span className="w-4 shrink-0 select-none opacity-75">{prefix}</span>
              <span className="whitespace-pre-wrap break-all flex-1">{line.text || ' '}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DiffViewer;
