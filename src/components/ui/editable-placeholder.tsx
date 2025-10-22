'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Pencil, Check, X, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface EditablePlaceholderProps {
  placeholder: string;
  onSave: (value: string) => void;
  getSuggestions?: (context: string) => Promise<string[]>;
  context?: string;
  className?: string;
}

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
  interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
  }
}

export function EditablePlaceholder({
  placeholder,
  onSave,
  getSuggestions,
  context = '',
  className,
}: EditablePlaceholderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef<string>('');
  const { toast } = useToast();

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          toast({
            variant: "destructive",
            title: "Voice Recognition Error",
            description: `An error occurred: ${event.error}`,
          });
        }
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += event.results[i][0].transcript + ' ';
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        // Append to existing value (persistent)
        setValue(finalTranscriptRef.current + interimTranscript);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditing && getSuggestions && showSuggestions) {
      setIsLoadingSuggestions(true);
      getSuggestions(context || placeholder)
        .then((results) => {
          setSuggestions(results);
          setIsLoadingSuggestions(false);
        })
        .catch(() => {
          setSuggestions([]);
          setIsLoadingSuggestions(false);
        });
    }
  }, [isEditing, showSuggestions, getSuggestions, context, placeholder]);

  const handleSave = () => {
    if (value.trim()) {
      onSave(value);
      setIsEditing(false);
      setValue('');
      setShowSuggestions(false);
      finalTranscriptRef.current = ''; // Reset transcript
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
      }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setValue('');
    setShowSuggestions(false);
    finalTranscriptRef.current = ''; // Reset transcript
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast({
        variant: "destructive",
        title: "Browser Not Supported",
        description: "Your browser does not support voice recognition.",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Initialize transcript with current value
      finalTranscriptRef.current = value;
      recognitionRef.current.start();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setValue(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleClick = () => {
    setIsEditing(true);
    setShowSuggestions(true);
  };

  if (!isEditing) {
    return (
      <span
        onClick={handleClick}
        className={cn(
          'inline-flex items-center gap-1 cursor-pointer group transition-all',
          'border-b-2 border-dotted border-primary/40 hover:border-primary',
          'px-2 py-0.5 rounded',
          'hover:bg-primary/5',
          className
        )}
      >
        <span className="text-muted-foreground group-hover:text-foreground transition-colors">
          {placeholder}
        </span>
        <Pencil className="w-3 h-3 text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </span>
    );
  }

  return (
    <Popover open={showSuggestions && suggestions.length > 0} onOpenChange={setShowSuggestions}>
      <PopoverTrigger asChild>
        <span className="inline-flex items-center gap-1">
          <Input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSave();
              } else if (e.key === 'Escape') {
                handleCancel();
              }
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className="inline-flex h-7 w-48 text-sm"
          />
          <Button
            size="sm"
            variant="ghost"
            onClick={handleVoiceInput}
            className={cn(
              "h-7 w-7 p-0 transition-colors",
              isListening && "bg-red-100 hover:bg-red-200"
            )}
            title={isListening ? "Stop recording" : "Start voice input"}
          >
            <Mic className={cn(
              "w-4 h-4",
              isListening ? "text-red-600 animate-pulse" : "text-blue-600"
            )} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSave}
            className="h-7 w-7 p-0"
            title="Save"
          >
            <Check className="w-4 h-4 text-green-600" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCancel}
            className="h-7 w-7 p-0"
            title="Cancel"
          >
            <X className="w-4 h-4 text-red-600" />
          </Button>
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2" align="start">
        {isLoadingSuggestions ? (
          <div className="text-sm text-muted-foreground py-2 px-3">
            Loading suggestions...
          </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground px-3 py-1">
              Suggestions:
            </div>
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
