'use client';

import { useRef } from 'react';
import Editor, { type BeforeMount } from '@monaco-editor/react';
import { SupportedLanguage } from '@/lib/judge0';

interface CodeEditorProps {
  language: SupportedLanguage;
  value: string;
  onChange: (value: string) => void;
  defaultCode?: string;
}

/**
 * Code colours from the brand ramps: text Paper, comments Mist,
 * keywords and numbers from the sunset steps, the caret is the red cursor.
 */
const defineApexTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('apex-night', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'F2EFEA' },
      { token: 'comment', foreground: '8E8296', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'E49382' },
      { token: 'string', foreground: 'E9C9BE' },
      { token: 'number', foreground: 'E17864' },
      { token: 'type', foreground: 'E6AEA0' },
      { token: 'delimiter', foreground: 'B3A9BA' },
      { token: 'operator', foreground: 'B3A9BA' },
      { token: 'identifier', foreground: 'F2EFEA' },
    ],
    colors: {
      'editor.background': '#0B0A12',
      'editor.foreground': '#F2EFEA',
      'editorLineNumber.foreground': '#4A4152',
      'editorLineNumber.activeForeground': '#F2EFEA',
      'editor.lineHighlightBackground': '#120B18',
      'editor.lineHighlightBorder': '#120B18',
      'editor.selectionBackground': '#3D0D18',
      'editor.inactiveSelectionBackground': '#2B0D19',
      'editorCursor.foreground': '#E3120B',
      'editorIndentGuide.background1': '#1C0C1A',
      'editorIndentGuide.activeBackground1': '#3D0D18',
      'editorWhitespace.foreground': '#1C0C1A',
      'editorWidget.background': '#120F1A',
      'editorWidget.border': '#2A2433',
      'editorSuggestWidget.background': '#120F1A',
      'editorSuggestWidget.selectedBackground': '#1C0C1A',
      'scrollbarSlider.background': '#3D0D1880',
      'scrollbarSlider.hoverBackground': '#3D0D18',
    },
  });
};

export default function CodeEditor({ language, value, onChange }: CodeEditorProps) {
  const editorRef = useRef<import('monaco-editor').editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount = (editor: import('monaco-editor').editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
  };

  const getLanguageId = (lang: string) => {
    switch (lang) {
      case 'python': return 'python';
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'python';
    }
  };

  return (
    <div className="h-full w-full bg-night">
      <Editor
        height="100%"
        defaultLanguage={getLanguageId(language)}
        language={getLanguageId(language)}
        value={value}
        onChange={(value) => onChange(value || '')}
        beforeMount={defineApexTheme}
        onMount={handleEditorDidMount}
        theme="apex-night"
        loading={<span className="label text-mist">Загружаю редактор…</span>}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
          lineHeight: 22,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'on',
          tabSize: 2,
          insertSpaces: true,
          detectIndentation: false,
          padding: { top: 16, bottom: 16 },
          renderLineHighlight: 'line',
          cursorStyle: 'line',
          cursorWidth: 2,
          bracketPairColorization: { enabled: false },
          guides: { bracketPairs: false },
        }}
      />
    </div>
  );
}
