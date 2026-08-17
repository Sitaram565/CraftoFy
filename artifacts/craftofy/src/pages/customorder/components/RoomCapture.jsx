import React, { useRef, useState, useEffect, useCallback } from 'react';
import { FiCamera, FiUpload, FiRefreshCw, FiVideo, FiX } from 'react-icons/fi';
import { MdQrCodeScanner } from 'react-icons/md';

function RoomCapture({ onNext, data, setData }) {
  const fileInputRef  = useRef();
  const videoInputRef = useRef();
  const videoPreview  = useRef();
  const canvasRef     = useRef();
  const streamRef     = useRef(null);

  const [mode,     setMode]     = useState('idle'); // idle | camera | scanning
  const [dragOver, setDragOver] = useState(false);
  const [error,    setError]    = useState('');

  /* ── stop camera stream on unmount ── */
  useEffect(() => {
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()); };
  }, []);

  /* ── save captured image from any source ── */
  function save(url, name) {
    setData(d => ({ ...d, capturedImage: url, imageName: name }));
    setMode('idle');
    setError('');
  }

  /* ── handle image file ── */
  function handleImageFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    save(URL.createObjectURL(file), file.name);
  }

  /* ── extract first frame from a video file ── */
  function extractVideoFrame(file) {
    if (!file) return;
    if (!file.type.startsWith('video/')) { setError('Please select a video file.'); return; }
    setError('');
    const url = URL.createObjectURL(file);
    const vid  = document.createElement('video');
    vid.src    = url;
    vid.muted  = true;
    vid.playsInline = true;
    vid.addEventListener('loadeddata', () => {
      vid.currentTime = 0.5; // grab from 0.5 sec to avoid black frame
    });
    vid.addEventListener('seeked', () => {
      const cvs = canvasRef.current;
      if (!cvs) return;
      cvs.width  = vid.videoWidth;
      cvs.height = vid.videoHeight;
      cvs.getContext('2d').drawImage(vid, 0, 0);
      cvs.toBlob(blob => {
        if (!blob) { setError('Could not extract frame from video.'); return; }
        save(URL.createObjectURL(blob), file.name.replace(/\.[^.]+$/, '') + '_frame.jpg');
        URL.revokeObjectURL(url);
      }, 'image/jpeg', 0.92);
    });
    vid.addEventListener('error', () => setError('Could not read video file.'));
  }

  /* ── open live camera for room scan ── */
  const startScan = useCallback(async () => {
    setError('');
    setMode('scanning');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoPreview.current) {
        videoPreview.current.srcObject = stream;
        videoPreview.current.play();
      }
    } catch (err) {
      const msg = err.name === 'NotAllowedError'
        ? 'Camera permission denied. Please allow camera access and try again.'
        : err.name === 'NotFoundError'
        ? 'No camera found on this device.'
        : 'Could not access camera: ' + err.message;
      setError(msg);
      setMode('idle');
    }
  }, []);

  /* ── capture frame from live camera ── */
  function captureFromCamera() {
    const vid = videoPreview.current;
    const cvs = canvasRef.current;
    if (!vid || !cvs) return;
    cvs.width  = vid.videoWidth  || 1280;
    cvs.height = vid.videoHeight || 720;
    cvs.getContext('2d').drawImage(vid, 0, 0);
    cvs.toBlob(blob => {
      if (!blob) { setError('Capture failed. Try again.'); return; }
      save(URL.createObjectURL(blob), 'room_scan_' + Date.now() + '.jpg');
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }, 'image/jpeg', 0.92);
  }

  function stopScan() {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setMode('idle');
  }

  function handleDrop(e) {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    if (f.type.startsWith('video/')) extractVideoFrame(f);
    else handleImageFile(f);
  }

  function clear() {
    setData(d => ({ ...d, capturedImage: null, imageName: null }));
    setMode('idle');
    setError('');
  }

  /* ══════════════════════════════════════════════════════════
     LIVE SCAN VIEW
  ══════════════════════════════════════════════════════════ */
  if (mode === 'scanning') {
    return (
      <div>
        <div className="text-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Live Room Scan</h2>
          <p className="text-xs text-gray-500 mt-0.5">Point camera at your room — capture when ready</p>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-4 border-green-500 shadow-lg mb-4 bg-black aspect-video">
          <video ref={videoPreview} autoPlay muted playsInline className="w-full h-full object-cover"/>
          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-25"
            style={{ backgroundImage: 'linear-gradient(rgba(34,197,94,0.7) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.7) 1px,transparent 1px)', backgroundSize: '25% 25%' }}/>
          {/* Corner markers */}
          {['top-2 left-2 border-l-4 border-t-4','top-2 right-2 border-r-4 border-t-4','bottom-2 left-2 border-l-4 border-b-4','bottom-2 right-2 border-r-4 border-b-4'].map((cls,i)=>(
            <div key={i} className={`absolute w-7 h-7 border-green-400 rounded-sm ${cls}`}/>
          ))}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-green-600/80 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 bg-white rounded-full animate-ping"/>
            SCANNING
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={stopScan}
            className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 font-semibold py-3 px-5 rounded-xl hover:bg-gray-50 transition text-sm">
            <FiX/> Cancel
          </button>
          <button onClick={captureFromCamera}
            className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2">
            <FiCamera className="text-lg"/> Capture Room
          </button>
        </div>
        <p className="text-xs text-center text-gray-400 mt-3">Stand at the corner for best coverage</p>
        <canvas ref={canvasRef} className="hidden"/>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     CAPTURED IMAGE VIEW
  ══════════════════════════════════════════════════════════ */
  if (data.capturedImage) {
    return (
      <div>
        <div className="text-center mb-4">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <span className="text-2xl">✅</span>
          </div>
          <h2 className="text-lg font-bold text-gray-800">Room Captured!</h2>
          <p className="text-xs text-gray-500 mt-0.5">Ready for AI analysis</p>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-4 border-green-500 shadow-lg mb-4">
          <img src={data.capturedImage} alt="Room" className="w-full object-cover max-h-72"/>
          <div className="absolute inset-0 pointer-events-none opacity-15"
            style={{ backgroundImage: 'linear-gradient(rgba(34,197,94,0.6) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.6) 1px,transparent 1px)', backgroundSize: '30px 30px'}}/>
          <div className="absolute top-3 right-3 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-lg">✓ Captured</div>
          {data.imageName && (
            <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
              {data.imageName}
            </div>
          )}
        </div>

        <div className="flex gap-3 mb-4">
          <button onClick={clear}
            className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition text-sm">
            <FiRefreshCw size={14}/> Retake
          </button>
          <button onClick={() => onNext()}
            className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl transition text-sm">
            Use This Photo →
          </button>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-xl">🤖</span>
          <div>
            <p className="text-sm font-bold text-green-700">Photo ready for AI analysis</p>
            <p className="text-xs text-gray-500">AI will map your room's dimensions and layout</p>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden"/>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════
     DEFAULT UPLOAD / SCAN VIEW
  ══════════════════════════════════════════════════════════ */
  return (
    <div>
      <div className="text-center mb-5">
        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <span className="text-3xl">📷</span>
        </div>
        <h2 className="text-xl font-bold text-gray-800">Capture Your Room</h2>
        <p className="text-sm text-gray-500 mt-1">Photo, video, or live scan — we'll extract the best frame</p>
      </div>

      {/* Drag-drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-7 text-center transition mb-4 ${dragOver ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-400 hover:bg-gray-50'}`}
      >
        <div className="text-4xl mb-2">🏠</div>
        <p className="text-sm font-semibold text-gray-700 mb-0.5">Drag & drop your room photo or video here</p>
        <p className="text-xs text-gray-400">Supports JPG, PNG, MP4, MOV — video frames extracted automatically</p>
      </div>

      {/* 3 action buttons */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {/* Upload Photo */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 text-gray-700 font-semibold py-4 rounded-xl transition text-xs">
          <FiUpload className="text-xl text-green-600"/>
          Upload Photo
        </button>

        {/* Upload Video */}
        <button
          onClick={() => videoInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 text-gray-700 font-semibold py-4 rounded-xl transition text-xs">
          <FiVideo className="text-xl text-blue-600"/>
          Upload Video
        </button>

        {/* Live Scan */}
        <button
          onClick={startScan}
          className="flex flex-col items-center justify-center gap-1.5 bg-green-700 hover:bg-green-800 text-white font-semibold py-4 rounded-xl transition text-xs">
          <MdQrCodeScanner className="text-xl"/>
          Live Scan
        </button>
      </div>

      {/* Also open camera for photo */}
      <button
        onClick={() => { fileInputRef.current?.setAttribute('capture','environment'); fileInputRef.current?.click(); }}
        className="w-full flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-green-400 text-gray-600 font-semibold py-3 rounded-xl transition text-sm mb-4">
        <FiCamera className="text-green-600"/> Open Camera (Photo)
      </button>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-3 flex items-center gap-2">
          <span className="text-red-500 text-sm">⚠️</span>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Hidden inputs */}
      <input ref={fileInputRef} type="file" accept="image/*"
        className="hidden" onChange={e => handleImageFile(e.target.files?.[0])}/>
      <input ref={videoInputRef} type="file" accept="video/*"
        className="hidden" onChange={e => extractVideoFrame(e.target.files?.[0])}/>
      <canvas ref={canvasRef} className="hidden"/>

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
        <p className="text-xs font-bold text-amber-700 mb-2">📸 Tips for a great scan</p>
        <ul className="space-y-1">
          {[
            'Stand at the corner to capture the full room',
            'Video scan: slowly pan around the room for best results',
            'Ensure good lighting — avoid harsh shadows',
            'Include all walls, floor, and existing furniture',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
              <span className="w-4 h-4 bg-amber-400 text-white rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i+1}</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default RoomCapture;
