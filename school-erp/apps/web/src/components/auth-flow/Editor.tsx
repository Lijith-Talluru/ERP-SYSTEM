'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Image as ImageIcon, Move, X, ZoomIn, ZoomOut } from './signup-flow-icons';
import { imageStyle } from './crop';
import { EDITOR } from './layout';
import type { SignupFlow } from './useSignupFlow';

const formatSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
const PREVIEW_LABELS = ['ID Card', 'Portal', 'Roster'];

export function PhotoEditor({ flow }: { flow: SignupFlow }) {
  const e = flow.editor;
  const t = e ? (e.zoom - 1) / (EDITOR.MAX_ZOOM - 1) : 0;
  const moved = !!e && (Math.abs(e.x) > 2 || Math.abs(e.y) > 2);
  return (
    <AnimatePresence>
      {e && (
        <motion.div
          key="editor"
          className="su-editor-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, delay: 0.05 } }}
          transition={{ duration: 0.28 }}
        >
          <motion.div
            className="su-editor"
            role="dialog"
            aria-modal="true"
            aria-label="Edit your photo"
            style={{ width: EDITOR.W }}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10, transition: { duration: 0.2, delay: 0 } }}
            transition={{ type: 'spring', visualDuration: 0.42, bounce: 0.2 }}
            onKeyDown={(ev) => {
              if (ev.key === 'Escape') flow.handle.cancelCrop();
              if (ev.key === 'Enter') flow.handle.saveCrop();
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="su-display text-[19px] font-bold">Edit your photo</div>
                <div className="mt-0.5 text-[13px]" style={{ color: 'var(--ink-2)' }}>
                  Drag to reposition, zoom to frame your face.
                </div>
              </div>
              <button type="button" className="su-icon-btn" aria-label="Close" onClick={flow.handle.cancelCrop}>
                <X size={18} strokeWidth={2.2} />
              </button>
            </div>

            <div className="mt-5 flex gap-6">
              <div>
                <div
                  className="su-editor__stage"
                  data-part="editor-stage"
                  style={{ width: EDITOR.STAGE_W, height: EDITOR.STAGE_H, cursor: flow.panning ? 'grabbing' : 'grab' }}
                  onPointerDown={(ev) => {
                    ev.currentTarget.setPointerCapture(ev.pointerId);
                    flow.handle.panMove(ev.clientX, ev.clientY);
                  }}
                  onPointerMove={(ev) =>
                    ev.currentTarget.hasPointerCapture(ev.pointerId) && flow.handle.panMove(ev.clientX, ev.clientY)
                  }
                  onPointerUp={() => flow.handle.panEnd()}
                  onWheel={(ev) => flow.setZoom(e.zoom - ev.deltaY * 0.0025)}
                >
                  <img data-part="editor-img" src={e.src} alt="Your photo" draggable={false} style={imageStyle(e)} />
                  <div
                    data-part="crop-window"
                    className="su-editor__window"
                    style={{ width: EDITOR.D, height: EDITOR.D, marginLeft: -EDITOR.D / 2, marginTop: -EDITOR.D / 2 }}
                  >
                    <motion.div
                      className="su-editor__grid"
                      initial={false}
                      animate={{ opacity: flow.panning ? 1 : 0 }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                  <AnimatePresence>
                    {!moved && !flow.panning && (
                      <motion.div
                        key="hint"
                        className="su-editor__hint"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6, transition: { duration: 0.18, delay: 0 } }}
                        transition={{ delay: 0.35, duration: 0.3 }}
                      >
                        <Move size={13} strokeWidth={2.4} /> Drag to reposition
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-4 flex items-center gap-3" style={{ color: 'var(--ink-3)' }}>
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={e.zoom <= 1}
                    onClick={() => flow.setZoom(e.zoom - 0.25)}
                    className="grid size-7 place-items-center rounded-lg hover:bg-[#F4F5FB] hover:text-[#181824] disabled:opacity-40 cursor-pointer transition"
                  >
                    <ZoomOut size={17} strokeWidth={2.2} />
                  </button>
                  <div
                    className="su-editor__track"
                    data-part="zoom-track"
                    onPointerDown={(ev) => {
                      ev.currentTarget.setPointerCapture(ev.pointerId);
                      flow.handle.zoomTo(ev.clientX);
                    }}
                    onPointerMove={(ev) =>
                      ev.currentTarget.hasPointerCapture(ev.pointerId) && flow.handle.zoomTo(ev.clientX)
                    }
                  >
                    <span className="su-editor__fill" style={{ width: `${t * 100}%` }} />
                    <span
                      className="su-editor__thumb"
                      role="slider"
                      tabIndex={0}
                      aria-label="Zoom"
                      aria-valuemin={1}
                      aria-valuemax={EDITOR.MAX_ZOOM}
                      aria-valuenow={Number(e.zoom.toFixed(2))}
                      style={{ left: `${t * 100}%` }}
                      onKeyDown={(ev) => {
                        if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') flow.setZoom(e.zoom + 0.1);
                        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') flow.setZoom(e.zoom - 0.1);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={e.zoom >= EDITOR.MAX_ZOOM}
                    onClick={() => flow.setZoom(e.zoom + 0.25)}
                    className="grid size-7 place-items-center rounded-lg hover:bg-[#F4F5FB] hover:text-[#181824] disabled:opacity-40 cursor-pointer transition"
                  >
                    <ZoomIn size={17} strokeWidth={2.2} />
                  </button>
                  <span className="w-[34px] text-right text-[12.5px] font-semibold tabular-nums" style={{ color: 'var(--ink-2)' }}>
                    {e.zoom.toFixed(1)}×
                  </span>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="su-label">Preview</div>
                <div className="mt-3 flex flex-col gap-3">
                  {EDITOR.PREVIEWS.map((size, i) => (
                    <div key={size} className="flex items-center gap-3">
                      <div className="su-editor__preview" style={{ width: size, height: size }}>
                        <img src={e.src} alt="" draggable={false} style={imageStyle(e, size)} />
                      </div>
                      <span className="text-[12.5px] font-medium" style={{ color: 'var(--ink-2)' }}>
                        {PREVIEW_LABELS[i]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="su-editor__file mt-auto">
                  <ImageIcon size={16} strokeWidth={2.2} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[12.5px] font-semibold">{e.name}</div>
                    <div className="mt-0.5 truncate text-[11.5px]" style={{ color: 'var(--ink-3)' }}>
                      {formatSize(e.size)} · {e.dims}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: 'var(--ink-3)' }}>
                Only the circle is saved.
              </span>
              <div className="flex gap-2.5">
                <button type="button" className="su-btn--ghost su-btn--sm" onClick={flow.handle.cancelCrop}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="su-btn su-btn--sm px-5"
                  style={{ width: 'auto' }}
                  onClick={flow.handle.saveCrop}
                >
                  Save photo
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
