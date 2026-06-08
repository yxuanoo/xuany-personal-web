import sys, os

PYEND = '"""'
END = """end"""

tpl = PYEND + '''
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Upload, Image, Check, Sparkles, ArrowRight, RefreshCw, Clipboard, Loader2, Brain, AlertCircle } from 'lucide-react';
import { useSmartIntake } from '../../../hooks/useSmartIntake';
import type { ClothingInfo } from './aiService';
import { getRandomMessage } from './aiService';
import RecognitionCard from './RecognitionCard';
import ConfirmCard from './ConfirmCard';
import CompleteCard from './CompleteCard';

type Step = 'upload' | 'loading-model' | 'recognizing' | 'confirm' | 'complete';

interface ClothingIntakeProps {
  onSave: (clothing: Omit<ClothingInfo, 'location'> & { imageUrl: string; processedImageUrl?: string }) => void;
  onViewCloset: () => void;
}

const CATEGORY_TEMP: Record<string, string> = {
  '0-15': '\u51ac\u5b63', '10-30': '\u6625\u79cb', '15-28': '\u6625\u79cb',
  '20-35': '\u590f\u5b63', '25-40': '\u590f\u5b63', '0-35': '\u56db\u5b63',
  '15-25': '\u6625\u79cb',
};

function colorNameFromHex(hex: string): string {
  const map: Record<string, string> = {
    '#000000': '\u9ed1\u8272', '#ffffff': '\u767d\u8272', '#808080': '\u7070\u8272', '#ffc0cb': '\u7c89\u8272',
    '#ff6b6b': '\u7ea2\u8272', '#ffa500': '\u6a59\u8272', '#ffd700': '\u9ec4\u8272', '#90ee90': '\u7eff\u8272',
    '#87ceeb': '\u84dd\u8272', '#dda0dd': '\u7d2b\u8272', '#d2691e': '\u68d5\u8272', '#f5deb3': '\u7c73\u8272',
    '#191970': '\u85cf\u84dd', '#00008b': '\u6df1\u84dd', '#add8e6': '\u6d45\u84dd', '#00ffff': '\u9752\u8272',
    '#ffaa00': '\u91d1\u8272', '#c0c0c0': '\u94f6\u8272',
  };
  const key = hex.toLowerCase();
  return map[key] || (hex.length === 7 ? '\u81ea\u5b9a\u4e49' : '\u5176\u4ed6');
}

const ClothingIntake: React.FC<ClothingIntakeProps> = ({ onSave, onViewCloset }) => {
  const { analyzeImage, isAnalyzing, pipelineStatus } = useSmartIntake();
  const [step, setStep] = useState<Step>('upload');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [clothingInfo, setClothingInfo] = useState<ClothingInfo | null>(null);
  const [recognitionMessage, setRecognitionMessage] = useState('');
  const [modelError, setModelError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pipelineStatus === 'loading-model') {
      setStep('loading-model');
      setRecognitionMessage('\u6b63\u5728\u52a0\u8f7dAI\u6a21\u578b...');
    } else if (pipelineStatus === 'error') {
      setModelError(true);
      if (step === 'loading-model') setStep('upload');
    }
  }, [pipelineStatus]);

  const handleFileSelect = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const url = e.target?.result as string;
      setImageUrl(url);
      setStep('recognizing');
      setRecognitionMessage(getRandomMessage());
      await new Promise(r => setTimeout(r, 800));
      try {
        const result = await analyzeImage(file);
        if (result.processedImageUrl) {
          setProcessedImageUrl(result.processedImageUrl);
        }
        const tempKey = String(result.suggestedTemp[0]) + '-' + String(result.suggestedTemp[1]);
        const clothingResult: ClothingInfo & { aiLabels: any } = {
          name: file.name.replace(/\.[^/.]+$/, '') || '\u672a\u77e5\u670d\u88c5',
          category: result.category,
          color: colorNameFromHex(result.color),
          temperature: CATEGORY_TEMP[tempKey] || '\u6625\u79cb',
          location: '\u8863\u67dc\u4e2d\u5c42',
          confidence: result.confidence,
          vibeMessage: result.vibeMessage,
          aiLabels: result.labels,
        };
        setClothingInfo(clothingResult);
        setTimeout(() => setStep('confirm'), 300);
      } catch (error) {
        console.error('\u8bc6\u522b\u5931\u8d25:', error);
        setClothingInfo({
          name: '\u672a\u77e5\u670d\u88c5', category: '\u4e0a\u88c5', color: '\u5176\u4ed6',
          temperature: '\u6625\u79cb', location: '\u8863\u67dc\u4e2d\u5c42', confidence: 0.3,
        });
        setStep('confirm');
      }
    };
    reader.readAsDataURL(file);
  }, [analyzeImage]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dropZoneRef.current?.classList.remove('ring-4', 'ring-pink-400');
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dropZoneRef.current?.classList.add('ring-4', 'ring-pink-400');
  }, []);

  const handleDragLeave = useCallback(() => {
    dropZoneRef.current?.classList.remove('ring-4', 'ring-pink-400');
  }, []);

  const handleClick = useCallback(() => fileInputRef.current?.click(), []);
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
  }, [handleFileSelect]);

  const handleConfirm = useCallback((info: ClothingInfo) => {
    setClothingInfo(info);
    setStep('complete');
  }, []);

  const handleSave = useCallback(() => {
    if (clothingInfo && imageUrl) {
      onSave({
        name: clothingInfo.name,
        category: clothingInfo.category,
        color: clothingInfo.color,
        temperature: clothingInfo.temperature,
        imageUrl,
        processedImageUrl: processedImageUrl || undefined,
      });
    }
  }, [clothingInfo, imageUrl, processedImageUrl, onSave]);

  const handleContinue = useCallback(() => {
    setStep('upload');
    setImageUrl(''); setProcessedImageUrl(''); setClothingInfo(null);
  }, []);

  const handleRetry = useCallback(() => {
    setStep('upload');
    setImageUrl(''); setProcessedImageUrl(''); setClothingInfo(null);
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (step !== 'upload') return;
      const file = e.clipboardData?.items?.[0]?.getAsFile();
      if (file?.type.startsWith('image/')) { handleFileSelect(file); e.preventDefault(); }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [step, handleFileSelect]);

  const steps = [
    { id: 'upload' as const, label: '\u4e0a\u4f20', done: step !== 'upload' },
    { id: 'recognizing' as const, label: '\u8bc6\u522b', done: step === 'confirm' || step === 'complete' },
    { id: 'confirm' as const, label: '\u786e\u8ba4', done: step === 'complete' },
    { id: 'complete' as const, label: '\u5b8c\u6210', done: step === 'complete' },
  ];

  if (step === 'loading-model') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-6 animate-pulse">
            <Brain size={36} className="text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">{'\u6b63\u5728\u52a0\u8f7d'} AI {'\u6a21\u578b...'}</h3>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
          <p className="text-sm text-gray-500 mb-4">{'\u9996\u6b21\u4f7f\u7528\u9700\u8981\u4e0b\u8f7d'} AI {'\u6a21\u578b\uff08\u7ea6'} 500MB{'\uff09\uff0c\u4e4b\u540e\u81ea\u52a8\u7f13\u5b58'}</p>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
            <Loader2 size={16} className="animate-spin" />
            <span>{'\u6b63\u5728\u4ece'} HuggingFace Hub {'\u4e0b\u8f7d...'}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-center mb-8">
        {steps.map((s, index) => (
          <div key={s.id} className="flex items-center">
            <div className={
              'flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all duration-300 ' +
              (step === s.id ? 'bg-[#f472d0] text-white scale-110' : s.done ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400')
            }>
              {s.done ? <Check size={16} /> : index + 1}
            </div>
            <span className={'ml-2 text-sm font-medium ' + (step === s.id ? 'text-[#f472d0]' : s.done ? 'text-green-600' : 'text-gray-400')}>
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <ArrowRight size={16} className={'mx-4 ' + (steps[index + 1].done ? 'text-green-400' : 'text-gray-200')} />
            )}
          </div>
        ))}
      </div>

      {modelError && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
          <AlertCircle size={20} className="text-yellow-600 mt-0.5 shrink-0" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium">AI {'\u6a21\u578b\u52a0\u8f7d\u5931\u8d25'}</p>
            <p className="mt-1">{'\u7cfb\u7edf\u5c06\u4f7f\u7528\u57fa\u7840\u56fe\u50cf\u5206\u6790\uff0c\u8bc6\u522b\u51c6\u786e\u7387\u53ef\u80fd\u8f83\u4f4e\u3002\u60a8\u53ef\u4ee5\u5c1d\u8bd5\u5237\u65b0\u9875\u9762\u91cd\u65b0\u52a0\u8f7d\u3002'}</p>
          </div>
        </div>
      )}

      {step === 'upload' && (
        <div
          ref={dropZoneRef}
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className="bg-white rounded-2xl shadow-lg p-12 text-center cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] border-2 border-dashed border-gray-200 hover:border-[#f472d0] group"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#f472d0] to-purple-400 rounded-full mb-6 group-hover:scale-110 transition-transform duration-300">
            <Upload size={32} className="text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {'\u628a\u8863\u670d\u4ea4\u7ed9\u6211\u5e2e\u4f60\u6574\u7406'} {'\u2728'}
          </h3>
          <p className="text-gray-500 mb-6">{'\u4e0a\u4f20\u7167\u7247\uff0c'}AI {'\u81ea\u52a8\u8bc6\u522b\u8863\u7269\u7c7b\u522b\u3001\u989c\u8272\u5e76\u53bb\u9664\u80cc\u666f'}</p>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1"><Image size={16} />{'\u70b9\u51fb\u4e0a\u4f20'}</span>
            <span>{'\u6216'}</span>
            <span className="flex items-center gap-1"><RefreshCw size={16} />{'\u62d6\u62fd\u6587\u4ef6'}</span>
            <span>{'\u6216'}</span>
            <span className="flex items-center gap-1"><Clipboard size={16} />{'\u7c98\u8d34\u56fe\u7247'}</span>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </div>
      )}

      {step === 'recognizing' && (
        <RecognitionCard imageUrl={imageUrl} message={recognitionMessage} />
      )}

      {step === 'confirm' && clothingInfo && (
        <ConfirmCard
          imageUrl={processedImageUrl || imageUrl}
          processedImageUrl={processedImageUrl}
          clothingInfo={clothingInfo}
          onConfirm={handleConfirm}
          onRetry={handleRetry}
        />
      )}

      {step === 'complete' && clothingInfo && (
        <CompleteCard
          imageUrl={processedImageUrl || imageUrl}
          clothingInfo={clothingInfo}
          onViewCloset={onViewCloset}
          onContinue={handleContinue}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default ClothingIntake;
''' + PYEND

# Now write the file
os.makedirs('src/components/clothes/intake', exist_ok=True)
with open('src/components/clothes/intake/ClothingIntake.tsx', 'w', encoding='utf-8') as f:
    f.write(tpl)
print('Written OK')
