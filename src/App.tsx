import React, { useState } from 'react';
import { Plus, Trash2, Download, FileText } from 'lucide-react';

interface Subtitle {
  id: string;
  startTime: string;
  endTime: string;
  text: string;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const parseTime = (input: string) => {
  if (!input) return "00:00:00,000";
  let normalized = input.replace(',', '.');
  const parts = normalized.split(':');
  let h = 0, m = 0, s = 0, ms = 0;
  
  if (parts.length === 1) {
    const sParts = parts[0].split('.');
    s = Math.abs(parseInt(sParts[0]) || 0);
    if (sParts[1]) ms = Math.abs(parseInt(sParts[1].padEnd(3, '0').substring(0, 3)));
  } else if (parts.length === 2) {
    m = Math.abs(parseInt(parts[0]) || 0);
    const sParts = parts[1].split('.');
    s = Math.abs(parseInt(sParts[0]) || 0);
    if (sParts[1]) ms = Math.abs(parseInt(sParts[1].padEnd(3, '0').substring(0, 3)));
  } else if (parts.length >= 3) {
    h = Math.abs(parseInt(parts[0]) || 0);
    m = Math.abs(parseInt(parts[1]) || 0);
    const sParts = parts[2].split('.');
    s = Math.abs(parseInt(sParts[0]) || 0);
    if (sParts[1]) ms = Math.abs(parseInt(sParts[1].padEnd(3, '0').substring(0, 3)));
  }
  
  s += Math.floor(ms / 1000);
  ms = ms % 1000;
  m += Math.floor(s / 60);
  s = s % 60;
  h += Math.floor(m / 60);
  m = m % 60;
  
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
};

const addSeconds = (timeStr: string, secondsToAdd: number) => {
  const parts = timeStr.replace(',', '.').split(':');
  if (parts.length !== 3) return timeStr;
  let h = parseInt(parts[0]) || 0;
  let m = parseInt(parts[1]) || 0;
  let sParts = parts[2].split('.');
  let s = parseInt(sParts[0]) || 0;
  let ms = parseInt(sParts[1]) || 0;

  s += secondsToAdd;
  m += Math.floor(s / 60);
  s = s % 60;
  h += Math.floor(m / 60);
  m = m % 60;

  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
};

export default function App() {
  const [subtitles, setSubtitles] = useState<Subtitle[]>([
    { id: generateId(), startTime: '00:00:13,500', endTime: '00:00:15,900', text: 'Latest Stand Design' },
    { id: generateId(), startTime: '00:00:24,330', endTime: '00:00:26,330', text: 'Curve 1800R' },
    { id: generateId(), startTime: '00:00:30,000', endTime: '00:00:32,000', text: '' },
  ]);

  const updateSubtitle = (id: string, field: keyof Subtitle, value: string) => {
    setSubtitles(subs => subs.map(sub => sub.id === id ? { ...sub, [field]: value } : sub));
  };

  const formatTimeField = (id: string, field: 'startTime' | 'endTime', value: string) => {
    updateSubtitle(id, field, parseTime(value));
  };

  const addSubtitle = () => {
    const lastSub = subtitles[subtitles.length - 1];
    const newStartTime = lastSub ? lastSub.endTime : '00:00:00,000';
    const newEndTime = lastSub ? addSeconds(newStartTime, 2) : '00:00:02,000';
    setSubtitles([...subtitles, { id: generateId(), startTime: newStartTime, endTime: newEndTime, text: '' }]);
  };

  const removeSubtitle = (id: string) => {
    setSubtitles(subs => subs.filter(sub => sub.id !== id));
  };

  const generateSRT = () => {
    return subtitles.map((sub, index) => {
      return `${index + 1}\n${sub.startTime} --> ${sub.endTime}\n${sub.text}\n`;
    }).join('\n');
  };

  const downloadSRT = () => {
    const srtContent = generateSRT();
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subtitles.srt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">SRT Subtitle Editor</h1>
              <p className="text-sm text-slate-500">Create and edit subtitle files easily</p>
            </div>
          </div>
          <button 
            onClick={downloadSRT} 
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-sm w-full sm:w-auto justify-center"
          >
            <Download size={18} />
            Download .srt
          </button>
        </div>

        <div className="space-y-4">
          {subtitles.map((sub, index) => (
            <div key={sub.id} className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-slate-200 flex gap-4 transition-all hover:shadow-md">
              <div className="flex flex-col items-center justify-start pt-2">
                <span className="bg-slate-100 text-slate-500 font-mono text-sm font-medium w-8 h-8 rounded-full flex items-center justify-center">
                  {index + 1}
                </span>
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={sub.startTime}
                    onChange={(e) => updateSubtitle(sub.id, 'startTime', e.target.value)}
                    onBlur={(e) => formatTimeField(sub.id, 'startTime', e.target.value)}
                    className="font-mono text-sm border border-slate-300 rounded-lg px-3 py-1.5 w-32 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                    placeholder="00:00:00,000"
                  />
                  <span className="text-slate-400 font-mono">--&gt;</span>
                  <input
                    type="text"
                    value={sub.endTime}
                    onChange={(e) => updateSubtitle(sub.id, 'endTime', e.target.value)}
                    onBlur={(e) => formatTimeField(sub.id, 'endTime', e.target.value)}
                    className="font-mono text-sm border border-slate-300 rounded-lg px-3 py-1.5 w-32 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                    placeholder="00:00:00,000"
                  />
                  <span className="text-xs text-slate-400 ml-2 hidden sm:inline-block">
                    (e.g., 1:23.500 or 83.5)
                  </span>
                </div>
                <textarea
                  value={sub.text}
                  onChange={(e) => updateSubtitle(sub.id, 'text', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y min-h-[80px] text-slate-700 transition-shadow"
                  placeholder="Enter subtitle text here..."
                />
              </div>
              <div className="flex flex-col justify-start pt-1">
                <button 
                  onClick={() => removeSubtitle(sub.id)} 
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors p-2 rounded-lg"
                  title="Remove subtitle"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={addSubtitle} 
          className="w-full py-4 border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 font-medium"
        >
          <Plus size={20} />
          Add Subtitle Segment
        </button>
      </div>
    </div>
  );
}
