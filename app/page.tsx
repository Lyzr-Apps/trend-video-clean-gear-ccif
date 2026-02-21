'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  RiVideoLine,
  RiFireLine,
  RiDashboardLine,
  RiHistoryLine,
  RiSettings4Line,
  RiPlayCircleLine,
  RiUploadCloud2Line,
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiAddLine,
  RiCloseLine,
  RiCheckLine,
  RiTimeLine,
  RiFileTextLine,
  RiFilmLine,
  RiYoutubeLine,
  RiSearchLine,
  RiRefreshLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiExternalLinkLine,
  RiEditLine,
  RiMusicLine,
  RiEyeLine,
  RiImageLine,
  RiQuillPenLine,
  RiLoader4Line,
  RiStarLine,
  RiInformationLine,
  RiLinkLine,
  RiHashtag,
  RiGlobalLine,
  RiFlashlightLine,
  RiChatQuoteLine,
  RiBookOpenLine,
  RiSaveLine,
  RiDownloadLine
} from 'react-icons/ri'

// ── Agent IDs ──
const TREND_CONTENT_MANAGER_ID = '6998712c0c34a42cc6b18681'
const VIDEO_PRODUCER_ID = '69987147ce3cbf4cb9386a17'
const YOUTUBE_PUBLISHER_ID = '6998714792ed7d63ef102c64'

// ── Storage keys ──
const STORAGE_KEY = 'trendshorts_history'
const SETTINGS_KEY = 'trendshorts_settings'

// ── TypeScript interfaces ──
interface SelectedTopic {
  name: string
  search_volume: string
  category: string
  trending_since: string
}

interface ResearchQuote {
  quote: string
  source: string
}

interface MediaUrl {
  url: string
  type: string
  description: string
}

interface Research {
  summary: string
  key_facts: string[]
  quotes: ResearchQuote[]
  media_urls: MediaUrl[]
}

interface Scene {
  scene_number: number
  narration: string
  visual_direction: string
  duration_seconds: number
  music_mood: string
}

interface ScriptData {
  title: string
  total_duration_seconds: number
  word_count: number
  scenes: Scene[]
  full_script: string
  tags: string[]
  description: string
}

interface ManagerResponse {
  selected_topic: SelectedTopic
  research: Research
  script: ScriptData
}

interface VideoProducerResponse {
  video_url: string
  thumbnail_url: string
  duration_seconds: number
  file_size_mb: number
  resolution: string
  status: string
  title: string
  description: string
  tags: string[]
}

interface YouTubePublisherResponse {
  youtube_url: string
  video_id: string
  channel_name: string
  upload_status: string
  title: string
  description: string
  tags: string[]
  privacy_status: string
  published_at: string
}

type ShortStatus = 'generating' | 'draft' | 'rendering' | 'rendered' | 'publishing' | 'published'

interface ShortItem {
  id: string
  topic: string
  status: ShortStatus
  createdAt: string
  category: string
  scriptData?: ManagerResponse
  videoData?: VideoProducerResponse
  publishData?: YouTubePublisherResponse
  artifactFiles?: { file_url: string }[]
}

interface AppSettings {
  defaultCategory: string
  voicePreset: string
  videoTemplate: string
}

type ScreenType = 'dashboard' | 'script-review' | 'video-preview' | 'settings'

// ── Sample data ──
const SAMPLE_MANAGER_RESPONSE: ManagerResponse = {
  selected_topic: {
    name: 'AI Wearable Devices',
    search_volume: '450,000+',
    category: 'Technology',
    trending_since: '2025-02-18'
  },
  research: {
    summary: 'AI-powered wearable devices are reshaping how we interact with technology. From smart glasses to health monitors, the market is projected to hit $180 billion by 2027. Major players including Apple, Meta, and Google are racing to launch next-generation wearables that blend seamlessly into everyday life.',
    key_facts: [
      'Global AI wearable market expected to reach $180B by 2027',
      'Meta Ray-Ban smart glasses sold over 2 million units in Q4 2024',
      'Apple Vision Pro 2 announced with 40% weight reduction',
      'Health-focused wearables can now detect early signs of diabetes',
      'AI companion wearables are the fastest-growing subcategory'
    ],
    quotes: [
      { quote: 'Wearable AI is the next frontier of personal computing.', source: 'Tim Cook, Apple CEO' },
      { quote: 'We are just scratching the surface of what AI wearables can do for health.', source: 'Dr. Sarah Chen, MIT AI Lab' }
    ],
    media_urls: [
      { url: 'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?w=400', type: 'image', description: 'Smart glasses prototype' },
      { url: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?w=400', type: 'image', description: 'Wearable health monitor' }
    ]
  },
  script: {
    title: 'AI Wearables Are Taking Over -- Here Is What You Need To Know',
    total_duration_seconds: 45,
    word_count: 128,
    scenes: [
      {
        scene_number: 1,
        narration: 'Imagine a world where your glasses can translate languages in real-time, your watch detects disease before symptoms appear, and your earbuds serve as a personal AI assistant.',
        visual_direction: 'Fast montage of futuristic wearable devices with holographic UI overlays, neon color grading',
        duration_seconds: 10,
        music_mood: 'epic cinematic'
      },
      {
        scene_number: 2,
        narration: 'That world is here. The AI wearable market just exploded past $100 billion, and every major tech company is racing to own this space.',
        visual_direction: 'Animated graph showing market growth, logos of Apple, Meta, Google flying in',
        duration_seconds: 8,
        music_mood: 'intense electronic'
      },
      {
        scene_number: 3,
        narration: 'Meta sold over 2 million Ray-Ban smart glasses last quarter alone. Apple just announced Vision Pro 2 with a 40% weight reduction. And new health wearables can detect diabetes before your doctor can.',
        visual_direction: 'Product showcase shots with split screen comparisons, health data visualization',
        duration_seconds: 15,
        music_mood: 'tech ambient'
      },
      {
        scene_number: 4,
        narration: 'But the real game-changer? AI companion wearables -- devices that learn your habits, anticipate your needs, and become your always-on digital partner. The future is not just wearable, it is intelligent.',
        visual_direction: 'Close-up of person interacting with AI wearable, transition to futuristic cityscape, end card with subscribe CTA',
        duration_seconds: 12,
        music_mood: 'inspiring orchestral'
      }
    ],
    full_script: 'Imagine a world where your glasses can translate languages in real-time, your watch detects disease before symptoms appear, and your earbuds serve as a personal AI assistant. That world is here. The AI wearable market just exploded past $100 billion, and every major tech company is racing to own this space. Meta sold over 2 million Ray-Ban smart glasses last quarter alone. Apple just announced Vision Pro 2 with a 40% weight reduction. And new health wearables can detect diabetes before your doctor can. But the real game-changer? AI companion wearables -- devices that learn your habits, anticipate your needs, and become your always-on digital partner. The future is not just wearable, it is intelligent.',
    tags: ['AI', 'wearables', 'technology', 'Apple', 'Meta', 'smart glasses', 'health tech', 'future tech'],
    description: 'AI wearable devices are reshaping personal computing. From smart glasses to health monitors, discover why the biggest tech companies are going all-in on wearable AI.'
  }
}

const SAMPLE_VIDEO_RESPONSE: VideoProducerResponse = {
  video_url: 'https://example.com/rendered/ai-wearables-short.mp4',
  thumbnail_url: 'https://images.unsplash.com/photo-1617802690992-15d93263d3a9?w=400',
  duration_seconds: 45,
  file_size_mb: 28.4,
  resolution: '1080x1920',
  status: 'completed',
  title: 'AI Wearables Are Taking Over -- Here Is What You Need To Know',
  description: 'AI wearable devices are reshaping personal computing.',
  tags: ['AI', 'wearables', 'technology', 'shorts']
}

const SAMPLE_PUBLISH_RESPONSE: YouTubePublisherResponse = {
  youtube_url: 'https://youtube.com/shorts/abc123xyz',
  video_id: 'abc123xyz',
  channel_name: 'TrendShorts Official',
  upload_status: 'processed',
  title: 'AI Wearables Are Taking Over',
  description: 'AI wearable devices are reshaping personal computing.',
  tags: ['AI', 'wearables', 'technology'],
  privacy_status: 'public',
  published_at: '2025-02-20T14:30:00Z'
}

const CATEGORIES = ['General', 'Technology', 'Entertainment', 'Sports', 'Business', 'Health']

const LOADING_STEPS_GENERATE = [
  'Discovering trending topics...',
  'Analyzing search patterns...',
  'Researching news context...',
  'Gathering facts and sources...',
  'Writing narration script...',
  'Composing visual directions...',
  'Finalizing script package...'
]

const LOADING_STEPS_RENDER = [
  'Preparing scene assets...',
  'Generating voiceover audio...',
  'Compositing video layers...',
  'Applying visual effects...',
  'Encoding final output...'
]

const LOADING_STEPS_PUBLISH = [
  'Preparing metadata...',
  'Uploading to YouTube...',
  'Processing video...',
  'Finalizing publish...'
]

// ── Helpers ──
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return dateStr
  }
}

function safeParseJson(data: unknown): unknown {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return data
    }
  }
  return data
}

// ── Markdown renderer ──
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ── ErrorBoundary ──
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Inline sub-components ──

function StatusBadge({ status }: { status: ShortStatus }) {
  const config: Record<ShortStatus, { label: string; className: string }> = {
    generating: { label: 'Generating', className: 'bg-primary/20 text-primary border border-primary/30 animate-pulse' },
    draft: { label: 'Draft', className: 'bg-primary/20 text-primary border border-primary/30' },
    rendering: { label: 'Rendering', className: 'bg-secondary/20 text-secondary border border-secondary/30 animate-pulse' },
    rendered: { label: 'Rendered', className: 'bg-secondary/20 text-secondary border border-secondary/30' },
    publishing: { label: 'Publishing', className: 'bg-accent/20 text-accent border border-accent/30 animate-pulse' },
    published: { label: 'Published', className: 'bg-accent/20 text-accent border border-accent/30' },
  }
  const c = config[status] ?? config.draft
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono tracking-wide ${c.className}`}>{c.label}</span>
}

function LoadingOverlay({ steps, currentStep }: { steps: string[]; currentStep: number }) {
  const progress = Math.min(((currentStep + 1) / steps.length) * 100, 100)
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-8">
      <div className="relative">
        <div className="w-20 h-20 border-2 border-primary/20 rounded-full" />
        <div className="absolute inset-0 w-20 h-20 border-2 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <RiLoader4Line className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
      <div className="w-full max-w-sm space-y-3">
        <Progress value={progress} className="h-1.5 bg-muted" />
        <div className="space-y-1">
          {steps.map((step, i) => (
            <div key={i} className={`flex items-center gap-2 text-xs font-mono tracking-wide transition-all duration-300 ${i < currentStep ? 'text-primary/50' : i === currentStep ? 'text-primary' : 'text-muted-foreground/30'}`}>
              {i < currentStep ? (
                <RiCheckLine className="w-3 h-3 flex-shrink-0" />
              ) : i === currentStep ? (
                <RiLoader4Line className="w-3 h-3 flex-shrink-0 animate-spin" />
              ) : (
                <div className="w-3 h-3 flex-shrink-0" />
              )}
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: TREND_CONTENT_MANAGER_ID, name: 'Trend Content Manager', purpose: 'Coordinates trend discovery, research, and script generation' },
    { id: VIDEO_PRODUCER_ID, name: 'Video Producer', purpose: 'Renders video with voiceover from approved scripts' },
    { id: YOUTUBE_PUBLISHER_ID, name: 'YouTube Publisher', purpose: 'Publishes rendered video to YouTube channels' },
  ]
  return (
    <Card className="glass-card border-border/30">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
          <RiFlashlightLine className="w-3 h-3" />
          Agent Status
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="space-y-2">
          {agents.map((agent) => (
            <div key={agent.id} className={`flex items-center gap-2 p-2 rounded transition-all duration-300 ${activeAgentId === agent.id ? 'bg-primary/10 neon-border' : 'bg-muted/20'}`}>
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold tracking-wide truncate">{agent.name}</div>
                <div className="text-[10px] text-muted-foreground truncate">{agent.purpose}</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function NavBar({
  currentScreen,
  onNavigate,
  sampleData,
  onToggleSample,
}: {
  currentScreen: ScreenType
  onNavigate: (s: ScreenType) => void
  sampleData: boolean
  onToggleSample: (v: boolean) => void
}) {
  return (
    <header className="sticky top-0 z-50 w-full glass-card border-b border-border/20">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => onNavigate('dashboard')} className="flex items-center gap-2 group">
          <RiVideoLine className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg tracking-wide text-primary">TrendShorts</span>
        </button>
        <nav className="flex items-center gap-1">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3 py-1.5 text-xs font-mono tracking-wide rounded transition-all flex items-center gap-1.5 ${currentScreen === 'dashboard' ? 'text-primary bg-primary/10 neon-border' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <RiDashboardLine className="w-3.5 h-3.5" />
            Dashboard
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className={`px-3 py-1.5 text-xs font-mono tracking-wide rounded transition-all flex items-center gap-1.5 ${currentScreen === 'settings' ? 'text-primary bg-primary/10 neon-border' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <RiSettings4Line className="w-3.5 h-3.5" />
            Settings
          </button>
          <Separator orientation="vertical" className="h-5 mx-2 bg-border/30" />
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-[10px] font-mono tracking-wide text-muted-foreground uppercase">Sample</Label>
            <Switch id="sample-toggle" checked={sampleData} onCheckedChange={onToggleSample} className="data-[state=checked]:bg-primary" />
          </div>
        </nav>
      </div>
    </header>
  )
}

// ── Dashboard Screen ──
function DashboardScreen({
  shorts,
  onGenerate,
  onSelectShort,
  isGenerating,
  loadingStep,
  error,
  sampleData,
  onDeleteShort,
}: {
  shorts: ShortItem[]
  onGenerate: (category: string) => void
  onSelectShort: (item: ShortItem) => void
  isGenerating: boolean
  loadingStep: number
  error: string | null
  sampleData: boolean
  onDeleteShort: (id: string) => void
}) {
  const [category, setCategory] = useState('General')
  const displayShorts = sampleData
    ? [
        {
          id: 'sample-1',
          topic: 'AI Wearable Devices',
          status: 'published' as ShortStatus,
          createdAt: '2025-02-20T10:00:00Z',
          category: 'Technology',
          scriptData: SAMPLE_MANAGER_RESPONSE,
          videoData: SAMPLE_VIDEO_RESPONSE,
          publishData: SAMPLE_PUBLISH_RESPONSE,
        },
        {
          id: 'sample-2',
          topic: 'SpaceX Starship Launch',
          status: 'rendered' as ShortStatus,
          createdAt: '2025-02-19T15:30:00Z',
          category: 'Technology',
        },
        {
          id: 'sample-3',
          topic: 'Super Bowl Halftime Show',
          status: 'draft' as ShortStatus,
          createdAt: '2025-02-18T09:00:00Z',
          category: 'Entertainment',
          scriptData: SAMPLE_MANAGER_RESPONSE,
        },
        ...shorts,
      ]
    : shorts

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="text-center py-12 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-wide text-foreground">Turn Trending Topics Into YouTube Shorts</h1>
          <p className="text-sm text-muted-foreground font-mono tracking-wide max-w-lg mx-auto">Automatically discover trends, research context, generate scripts, render videos, and publish to YouTube.</p>
        </div>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-40 bg-input border-border/30 text-foreground text-xs font-mono">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border/30">
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} className="text-xs font-mono">{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => onGenerate(category)}
            disabled={isGenerating}
            className="bg-primary text-primary-foreground hover:bg-primary/90 neon-glow-strong transition-all duration-300 hover:scale-105 font-mono tracking-wide text-sm px-6"
          >
            {isGenerating ? (
              <>
                <RiLoader4Line className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <RiFlashlightLine className="w-4 h-4 mr-2" />
                Generate Script
              </>
            )}
          </Button>
        </div>
      </section>

      {/* Loading state */}
      {isGenerating && <LoadingOverlay steps={LOADING_STEPS_GENERATE} currentStep={loadingStep} />}

      {/* Error display */}
      {error && (
        <Card className="glass-card border-destructive/30 max-w-lg mx-auto">
          <CardContent className="py-4 px-4 flex items-center gap-3">
            <RiCloseLine className="w-5 h-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-destructive font-mono">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => onGenerate(category)} className="text-xs font-mono border-destructive/30 text-destructive hover:bg-destructive/10">
              <RiRefreshLine className="w-3 h-3 mr-1" />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* History section */}
      <section className="space-y-4" id="history">
        <div className="flex items-center gap-2">
          <RiHistoryLine className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-mono tracking-wide text-muted-foreground uppercase">Shorts History</h2>
          <Badge variant="outline" className="text-[10px] font-mono border-border/30">{displayShorts.length}</Badge>
        </div>

        {displayShorts.length === 0 ? (
          <Card className="glass-card border-border/20">
            <CardContent className="py-12 text-center space-y-3">
              <RiVideoLine className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-sm text-muted-foreground font-mono">No shorts yet. Generate your first script to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayShorts.map((item) => (
              <Card
                key={item.id}
                className="glass-card border-border/20 cursor-pointer transition-all duration-300 hover:neon-border hover:shadow-lg hover:shadow-primary/5 group"
                onClick={() => onSelectShort(item)}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold tracking-wide truncate group-hover:text-primary transition-colors">{item.topic}</h3>
                      <p className="text-[10px] font-mono text-muted-foreground mt-0.5">{formatDate(item.createdAt)}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] font-mono border-border/20 text-muted-foreground">{item.category}</Badge>
                    {!item.id.startsWith('sample-') && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteShort(item.id) }}
                        className="text-muted-foreground/30 hover:text-destructive transition-colors p-1"
                      >
                        <RiDeleteBinLine className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {item.scriptData?.script?.title && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{item.scriptData.script.title}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// ── Script Review Screen ──
function ScriptReviewScreen({
  item,
  onBack,
  onRenderVideo,
  isRendering,
  loadingStep,
  error,
}: {
  item: ShortItem
  onBack: () => void
  onRenderVideo: (item: ShortItem) => void
  isRendering: boolean
  loadingStep: number
  error: string | null
}) {
  const data = item.scriptData
  const topic = data?.selected_topic
  const research = data?.research
  const script = data?.script

  const [editedScript, setEditedScript] = useState(script?.full_script ?? '')
  const [editedScenes, setEditedScenes] = useState<Scene[]>(
    Array.isArray(script?.scenes) ? script.scenes.map(s => ({ ...s })) : []
  )
  const [expandedScenes, setExpandedScenes] = useState<Record<number, boolean>>({})

  const totalDuration = useMemo(() => {
    return editedScenes.reduce((sum, s) => sum + (s.duration_seconds || 0), 0)
  }, [editedScenes])

  const wordCount = useMemo(() => {
    return editedScript.split(/\s+/).filter(Boolean).length
  }, [editedScript])

  const toggleScene = (num: number) => {
    setExpandedScenes(prev => ({ ...prev, [num]: !prev[num] }))
  }

  const updateSceneNarration = (idx: number, text: string) => {
    setEditedScenes(prev => prev.map((s, i) => i === idx ? { ...s, narration: text } : s))
  }

  if (isRendering) {
    return (
      <div className="space-y-6">
        <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
          <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <LoadingOverlay steps={LOADING_STEPS_RENDER} currentStep={loadingStep} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back nav */}
      <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
        <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
      </button>

      {/* Topic header */}
      <Card className="glass-card border-border/20">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <RiFireLine className="w-5 h-5 text-primary flex-shrink-0" />
            <h2 className="text-lg font-bold tracking-wide flex-1 min-w-0">{topic?.name ?? item.topic}</h2>
            <div className="flex flex-wrap items-center gap-2">
              {topic?.search_volume && <Badge variant="outline" className="text-[10px] font-mono border-primary/20 text-primary"><RiSearchLine className="w-2.5 h-2.5 mr-1" />{topic.search_volume}</Badge>}
              {topic?.category && <Badge variant="outline" className="text-[10px] font-mono border-border/20">{topic.category}</Badge>}
              {topic?.trending_since && <Badge variant="outline" className="text-[10px] font-mono border-border/20"><RiTimeLine className="w-2.5 h-2.5 mr-1" />{topic.trending_since}</Badge>}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column - Script Editor */}
        <div className="space-y-4">
          <Card className="glass-card border-border/20">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                <RiQuillPenLine className="w-3.5 h-3.5" />
                Full Script
              </CardTitle>
              {script?.title && <CardDescription className="text-sm font-semibold text-foreground mt-1">{script.title}</CardDescription>}
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <Textarea
                value={editedScript}
                onChange={(e) => setEditedScript(e.target.value)}
                className="min-h-[200px] bg-input border-border/20 text-foreground text-sm font-mono leading-relaxed resize-y"
              />
            </CardContent>
          </Card>

          {/* Scene breakdown */}
          <Card className="glass-card border-border/20">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                <RiFilmLine className="w-3.5 h-3.5" />
                Scene Breakdown ({editedScenes.length} scenes)
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {editedScenes.map((scene, idx) => {
                const sceneNum = scene.scene_number ?? idx + 1
                return (
                  <Collapsible key={idx} open={expandedScenes[sceneNum] ?? false} onOpenChange={() => toggleScene(sceneNum)}>
                    <CollapsibleTrigger asChild>
                      <button className="w-full flex items-center justify-between p-3 rounded bg-muted/30 hover:bg-muted/50 transition-colors text-left">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span className="text-[10px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded flex-shrink-0">S{sceneNum}</span>
                          <span className="text-xs text-foreground truncate">{(scene.narration ?? '').slice(0, 60)}...</span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                          <Badge variant="outline" className="text-[10px] font-mono border-border/20">{scene.duration_seconds ?? 0}s</Badge>
                          {expandedScenes[sceneNum] ? <RiArrowUpSLine className="w-4 h-4 text-muted-foreground" /> : <RiArrowDownSLine className="w-4 h-4 text-muted-foreground" />}
                        </div>
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="p-3 space-y-3 border border-border/10 rounded-b bg-muted/10">
                        <div>
                          <Label className="text-[10px] font-mono text-muted-foreground uppercase">Narration</Label>
                          <Textarea
                            value={scene.narration ?? ''}
                            onChange={(e) => updateSceneNarration(idx, e.target.value)}
                            className="mt-1 bg-input border-border/20 text-sm min-h-[80px] resize-y"
                          />
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge variant="outline" className="text-[10px] font-mono border-border/20"><RiTimeLine className="w-2.5 h-2.5 mr-1" />{scene.duration_seconds ?? 0}s</Badge>
                          {scene.music_mood && <Badge variant="outline" className="text-[10px] font-mono border-secondary/20 text-secondary"><RiMusicLine className="w-2.5 h-2.5 mr-1" />{scene.music_mood}</Badge>}
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right column - Visual cues & Research */}
        <div className="space-y-4">
          {/* Visual cue cards */}
          <Card className="glass-card border-border/20">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                <RiEyeLine className="w-3.5 h-3.5" />
                Visual Directions
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {editedScenes.map((scene, idx) => (
                <div key={idx} className="p-3 rounded bg-muted/20 border border-border/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">Scene {scene.scene_number ?? idx + 1}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{scene.duration_seconds ?? 0}s</span>
                  </div>
                  <p className="text-xs text-foreground/80 leading-relaxed">{scene.visual_direction ?? ''}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Media previews */}
          {Array.isArray(research?.media_urls) && research.media_urls.length > 0 && (
            <Card className="glass-card border-border/20">
              <CardHeader className="pb-3 px-4 pt-4">
                <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                  <RiImageLine className="w-3.5 h-3.5" />
                  Research Media
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="grid grid-cols-2 gap-2">
                  {research.media_urls.map((media, idx) => (
                    <div key={idx} className="relative rounded overflow-hidden bg-muted/30 aspect-video">
                      {media.type === 'image' && media.url ? (
                        <img src={media.url} alt={media.description ?? ''} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <RiImageLine className="w-6 h-6 text-muted-foreground/30" />
                        </div>
                      )}
                      {media.description && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1">
                          <p className="text-[10px] text-white truncate">{media.description}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Research panel */}
          <Card className="glass-card border-border/20">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                <RiBookOpenLine className="w-3.5 h-3.5" />
                Research Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-4">
              {research?.summary && (
                <div className="text-xs text-foreground/80 leading-relaxed">{renderMarkdown(research.summary)}</div>
              )}

              {Array.isArray(research?.key_facts) && research.key_facts.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-mono text-muted-foreground uppercase">Key Facts</h4>
                  <ul className="space-y-1">
                    {research.key_facts.map((fact, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                        <RiStarLine className="w-3 h-3 text-accent flex-shrink-0 mt-0.5" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(research?.quotes) && research.quotes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-muted-foreground uppercase">Quotes</h4>
                  {research.quotes.map((q, i) => (
                    <div key={i} className="p-2 bg-muted/20 rounded border-l-2 border-secondary/40">
                      <p className="text-xs text-foreground/80 italic flex items-start gap-1.5">
                        <RiChatQuoteLine className="w-3 h-3 text-secondary flex-shrink-0 mt-0.5" />
                        <span>{q.quote ?? ''}</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1 pl-5">-- {q.source ?? 'Unknown'}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tags */}
          {Array.isArray(script?.tags) && script.tags.length > 0 && (
            <Card className="glass-card border-border/20">
              <CardHeader className="pb-3 px-4 pt-4">
                <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                  <RiHashtag className="w-3.5 h-3.5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="flex flex-wrap gap-1.5">
                  {script.tags.map((tag, i) => (
                    <Badge key={i} variant="outline" className="text-[10px] font-mono border-primary/20 text-primary">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Script description */}
          {script?.description && (
            <Card className="glass-card border-border/20">
              <CardHeader className="pb-3 px-4 pt-4">
                <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
                  <RiFileTextLine className="w-3.5 h-3.5" />
                  Video Description
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-xs text-foreground/80 leading-relaxed">{script.description}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <Card className="glass-card border-destructive/30 max-w-lg mx-auto">
          <CardContent className="py-3 px-4 flex items-center gap-3">
            <RiCloseLine className="w-4 h-4 text-destructive flex-shrink-0" />
            <p className="text-xs text-destructive font-mono flex-1">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Bottom bar */}
      <div className="sticky bottom-0 py-4 glass-card border-t border-border/20 -mx-4 px-4 md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
              <RiTimeLine className="w-3 h-3" />
              <span>{totalDuration}s total</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
              <RiFileTextLine className="w-3 h-3" />
              <span>{wordCount} words</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">Back to Dashboard</button>
            <Button
              onClick={() => {
                const updatedItem: ShortItem = {
                  ...item,
                  scriptData: item.scriptData ? {
                    ...item.scriptData,
                    script: {
                      ...item.scriptData.script,
                      full_script: editedScript,
                      scenes: editedScenes,
                    },
                  } : undefined,
                }
                onRenderVideo(updatedItem)
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90 neon-glow-strong transition-all duration-300 hover:scale-105 font-mono tracking-wide text-sm"
            >
              <RiPlayCircleLine className="w-4 h-4 mr-2" />
              Render Video
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Video Preview Screen ──
function VideoPreviewScreen({
  item,
  onBack,
  onBackToScript,
  onPublish,
  onReRender,
  isPublishing,
  loadingStep,
  error,
}: {
  item: ShortItem
  onBack: () => void
  onBackToScript: () => void
  onPublish: (item: ShortItem, title: string, desc: string, tags: string[], channel: string) => void
  onReRender: (item: ShortItem) => void
  isPublishing: boolean
  loadingStep: number
  error: string | null
}) {
  const video = item.videoData
  const artifactFiles = Array.isArray(item.artifactFiles) ? item.artifactFiles : []

  const [title, setTitle] = useState(video?.title ?? item.scriptData?.script?.title ?? '')
  const [description, setDescription] = useState(video?.description ?? item.scriptData?.script?.description ?? '')
  const [tags, setTags] = useState<string[]>(Array.isArray(video?.tags) ? [...video.tags] : Array.isArray(item.scriptData?.script?.tags) ? [...item.scriptData!.script.tags] : [])
  const [newTag, setNewTag] = useState('')
  const [channel, setChannel] = useState('')

  const addTag = () => {
    const trimmed = newTag.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags(prev => [...prev, trimmed])
      setNewTag('')
    }
  }

  const removeTag = (idx: number) => {
    setTags(prev => prev.filter((_, i) => i !== idx))
  }

  if (isPublishing) {
    return (
      <div className="space-y-6">
        <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
          <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <LoadingOverlay steps={LOADING_STEPS_PUBLISH} currentStep={loadingStep} />
      </div>
    )
  }

  // If published, show success
  if (item.publishData) {
    const pub = item.publishData
    return (
      <div className="space-y-6">
        <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
          <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <div className="max-w-lg mx-auto space-y-6 py-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto neon-glow-strong">
              <RiCheckLine className="w-8 h-8 text-accent" />
            </div>
            <h2 className="text-xl font-bold tracking-wide">Published Successfully</h2>
            <p className="text-sm text-muted-foreground font-mono">Your short has been uploaded to YouTube</p>
          </div>
          <Card className="glass-card border-accent/20">
            <CardContent className="p-4 space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Title</span>
                  <span className="text-xs font-semibold text-right max-w-[60%] truncate">{pub?.title ?? 'N/A'}</span>
                </div>
                <Separator className="bg-border/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Channel</span>
                  <span className="text-xs">{pub?.channel_name ?? 'N/A'}</span>
                </div>
                <Separator className="bg-border/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Status</span>
                  <Badge variant="outline" className="text-[10px] font-mono border-accent/20 text-accent">{pub?.upload_status ?? 'N/A'}</Badge>
                </div>
                <Separator className="bg-border/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Privacy</span>
                  <span className="text-xs">{pub?.privacy_status ?? 'N/A'}</span>
                </div>
                <Separator className="bg-border/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Video ID</span>
                  <span className="text-xs font-mono">{pub?.video_id ?? 'N/A'}</span>
                </div>
                <Separator className="bg-border/10" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">Published At</span>
                  <span className="text-xs">{pub?.published_at ? formatDate(pub.published_at) : 'N/A'}</span>
                </div>
                {pub?.description && (
                  <>
                    <Separator className="bg-border/10" />
                    <div>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Description</span>
                      <p className="text-xs text-foreground/80 mt-1">{pub.description}</p>
                    </div>
                  </>
                )}
                {Array.isArray(pub?.tags) && pub.tags.length > 0 && (
                  <>
                    <Separator className="bg-border/10" />
                    <div>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Tags</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {pub.tags.map((t, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] font-mono border-border/20">{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
              {pub?.youtube_url && (
                <a href={pub.youtube_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:text-primary/80 transition-colors mt-2">
                  <RiYoutubeLine className="w-4 h-4" />
                  View on YouTube
                  <RiExternalLinkLine className="w-3 h-3" />
                </a>
              )}
            </CardContent>
          </Card>
          <div className="text-center">
            <Button onClick={onBack} variant="outline" className="font-mono text-xs border-border/30 hover:bg-muted/30">
              <RiArrowLeftLine className="w-3.5 h-3.5 mr-1.5" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
        <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
      </button>

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Video player area */}
        <Card className="glass-card border-border/20 overflow-hidden">
          <div className="aspect-[9/16] max-h-[500px] bg-muted/20 flex items-center justify-center relative mx-auto" style={{ maxWidth: '280px' }}>
            {video?.video_url && video.video_url !== 'sample string' ? (
              <video src={video.video_url} controls className="w-full h-full object-contain" />
            ) : artifactFiles.length > 0 && artifactFiles[0]?.file_url ? (
              <video src={artifactFiles[0].file_url} controls className="w-full h-full object-contain" />
            ) : video?.thumbnail_url && video.thumbnail_url !== 'sample string' ? (
              <div className="relative w-full h-full">
                <img src={video.thumbnail_url} alt="Thumbnail" className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <RiPlayCircleLine className="w-16 h-16 text-white/80" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-muted-foreground/40">
                <RiFilmLine className="w-12 h-12" />
                <span className="text-xs font-mono">Video Preview</span>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-2">
              {video?.duration_seconds != null && <Badge variant="outline" className="text-[10px] font-mono border-primary/20 text-primary"><RiTimeLine className="w-2.5 h-2.5 mr-1" />{video.duration_seconds}s</Badge>}
              {video?.file_size_mb != null && <Badge variant="outline" className="text-[10px] font-mono border-border/20"><RiDownloadLine className="w-2.5 h-2.5 mr-1" />{video.file_size_mb} MB</Badge>}
              {video?.resolution && <Badge variant="outline" className="text-[10px] font-mono border-border/20">{video.resolution}</Badge>}
              {video?.status && <Badge variant="outline" className="text-[10px] font-mono border-accent/20 text-accent">{video.status}</Badge>}
            </div>
          </CardContent>
        </Card>

        {/* Metadata form */}
        <Card className="glass-card border-border/20">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
              <RiEditLine className="w-3.5 h-3.5" />
              Video Metadata
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase">Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-input border-border/20 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase">Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-input border-border/20 text-sm min-h-[100px] resize-y"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase">Tags</Label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map((tag, idx) => (
                  <Badge key={idx} variant="outline" className="text-[10px] font-mono border-primary/20 text-primary pr-1">
                    {tag}
                    <button onClick={() => removeTag(idx)} className="ml-1 hover:text-destructive transition-colors">
                      <RiCloseLine className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                  placeholder="Add tag..."
                  className="bg-input border-border/20 text-xs flex-1"
                />
                <Button variant="outline" size="sm" onClick={addTag} className="border-border/20 text-xs font-mono">
                  <RiAddLine className="w-3 h-3" />
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase">Channel</Label>
              <Input
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="Enter channel name..."
                className="bg-input border-border/20 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <Card className="glass-card border-destructive/30">
            <CardContent className="py-3 px-4 flex items-center gap-3">
              <RiCloseLine className="w-4 h-4 text-destructive flex-shrink-0" />
              <p className="text-xs text-destructive font-mono flex-1">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={onBackToScript} className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              <RiArrowLeftLine className="w-3 h-3" /> Back to Script
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => onReRender(item)}
              className="border-secondary/30 text-secondary hover:bg-secondary/10 font-mono text-xs"
            >
              <RiRefreshLine className="w-3.5 h-3.5 mr-1.5" />
              Re-render
            </Button>
            <Button
              onClick={() => onPublish(item, title, description, tags, channel)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 neon-glow-strong transition-all duration-300 hover:scale-105 font-mono tracking-wide text-sm"
            >
              <RiUploadCloud2Line className="w-4 h-4 mr-2" />
              Publish to YouTube
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Settings Screen ──
function SettingsScreen({
  settings,
  onSaveSettings,
  onBack,
}: {
  settings: AppSettings
  onSaveSettings: (s: AppSettings) => void
  onBack: () => void
}) {
  const [localSettings, setLocalSettings] = useState<AppSettings>({ ...settings })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    onSaveSettings(localSettings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
        <RiArrowLeftLine className="w-3.5 h-3.5" /> Back to Dashboard
      </button>

      <h2 className="text-lg font-bold tracking-wide">Settings</h2>

      {/* YouTube Channels */}
      <Card className="glass-card border-border/20">
        <CardHeader className="pb-3 px-4 pt-4">
          <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
            <RiYoutubeLine className="w-3.5 h-3.5" />
            YouTube Channels
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="p-3 bg-muted/20 rounded border border-border/10">
            <div className="flex items-start gap-2">
              <RiInformationLine className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">YouTube channel connections are managed through Lyzr Studio. Configure your OAuth credentials and channel access there.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Default preferences */}
      <Card className="glass-card border-border/20">
        <CardHeader className="pb-3 px-4 pt-4">
          <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
            <RiSettings4Line className="w-3.5 h-3.5" />
            Default Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono text-muted-foreground uppercase">Default Category</Label>
            <Select value={localSettings.defaultCategory} onValueChange={(v) => setLocalSettings(prev => ({ ...prev, defaultCategory: v }))}>
              <SelectTrigger className="bg-input border-border/20 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border/30">
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-xs font-mono">{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono text-muted-foreground uppercase">Voice Preset</Label>
            <Select value={localSettings.voicePreset} onValueChange={(v) => setLocalSettings(prev => ({ ...prev, voicePreset: v }))}>
              <SelectTrigger className="bg-input border-border/20 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border/30">
                <SelectItem value="rachel" className="text-xs font-mono">Rachel (News Anchor)</SelectItem>
                <SelectItem value="adam" className="text-xs font-mono">Adam (Deep Voice)</SelectItem>
                <SelectItem value="bella" className="text-xs font-mono">Bella (Conversational)</SelectItem>
                <SelectItem value="josh" className="text-xs font-mono">Josh (Energetic)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono text-muted-foreground uppercase">Video Template</Label>
            <Select value={localSettings.videoTemplate} onValueChange={(v) => setLocalSettings(prev => ({ ...prev, videoTemplate: v }))}>
              <SelectTrigger className="bg-input border-border/20 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border/30">
                <SelectItem value="news-flash" className="text-xs font-mono">News Flash</SelectItem>
                <SelectItem value="cinematic" className="text-xs font-mono">Cinematic</SelectItem>
                <SelectItem value="minimalist" className="text-xs font-mono">Minimalist</SelectItem>
                <SelectItem value="dynamic" className="text-xs font-mono">Dynamic</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card className="glass-card border-border/20">
        <CardHeader className="pb-3 px-4 pt-4">
          <CardTitle className="text-xs font-mono tracking-wide text-muted-foreground uppercase flex items-center gap-2">
            <RiGlobalLine className="w-3.5 h-3.5" />
            API Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="p-3 bg-muted/20 rounded border border-border/10">
            <div className="flex items-start gap-2">
              <RiInformationLine className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">API keys for Google Trends, Remotion, ElevenLabs, and YouTube are managed securely in Lyzr Studio. Custom tool configuration is handled there as well.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono text-xs">
          <RiSaveLine className="w-3.5 h-3.5 mr-1.5" />
          Save Preferences
        </Button>
        {saved && (
          <span className="text-xs font-mono text-accent flex items-center gap-1">
            <RiCheckLine className="w-3 h-3" /> Saved
          </span>
        )}
      </div>
    </div>
  )
}

// ── Main Page ──
export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [shorts, setShorts] = useState<ShortItem[]>([])
  const [selectedShortId, setSelectedShortId] = useState<string | null>(null)
  const [sampleData, setSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isRendering, setIsRendering] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<AppSettings>({
    defaultCategory: 'General',
    voicePreset: 'rachel',
    videoTemplate: 'news-flash',
  })
  const [mounted, setMounted] = useState(false)

  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load from localStorage on mount
  useEffect(() => {
    setMounted(true)
    try {
      const savedShorts = localStorage.getItem(STORAGE_KEY)
      if (savedShorts) {
        const parsed = JSON.parse(savedShorts)
        if (Array.isArray(parsed)) setShorts(parsed)
      }
      const savedSettings = localStorage.getItem(SETTINGS_KEY)
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') setSettings(prev => ({ ...prev, ...parsed }))
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save to localStorage on change
  useEffect(() => {
    if (mounted) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(shorts)) } catch { /* */ }
    }
  }, [shorts, mounted])

  useEffect(() => {
    if (mounted) {
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch { /* */ }
    }
  }, [settings, mounted])

  const selectedShort = useMemo(() => {
    return shorts.find(s => s.id === selectedShortId) ?? null
  }, [shorts, selectedShortId])

  const startLoadingAnimation = useCallback((steps: string[]) => {
    setLoadingStep(0)
    let step = 0
    if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current)
    loadingIntervalRef.current = setInterval(() => {
      step += 1
      if (step < steps.length) {
        setLoadingStep(step)
      }
    }, 4500)
  }, [])

  const stopLoadingAnimation = useCallback(() => {
    if (loadingIntervalRef.current) {
      clearInterval(loadingIntervalRef.current)
      loadingIntervalRef.current = null
    }
  }, [])

  const updateShort = useCallback((id: string, updates: Partial<ShortItem>) => {
    setShorts(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [])

  // ── Generate Script ──
  const handleGenerate = useCallback(async (category: string) => {
    setError(null)
    setIsGenerating(true)
    setActiveAgentId(TREND_CONTENT_MANAGER_ID)
    startLoadingAnimation(LOADING_STEPS_GENERATE)

    const newId = generateId()
    const newShort: ShortItem = {
      id: newId,
      topic: 'Discovering trends...',
      status: 'generating',
      createdAt: new Date().toISOString(),
      category,
    }
    setShorts(prev => [newShort, ...prev])
    setSelectedShortId(newId)

    try {
      const message = `Find the top trending topic in the ${category} category from Google Trends US. Research it thoroughly and generate a 30-60 second narration script for a YouTube Short with scene-by-scene visual directions.`
      const result = await callAIAgent(message, TREND_CONTENT_MANAGER_ID)

      stopLoadingAnimation()
      setIsGenerating(false)
      setActiveAgentId(null)

      if (result.success) {
        let data = safeParseJson(result?.response?.result) as Record<string, unknown> | null
        if (!data || typeof data !== 'object') {
          data = safeParseJson(result?.response) as Record<string, unknown> | null
        }

        const managerData = data as unknown as ManagerResponse | null
        const topicName = managerData?.selected_topic?.name ?? managerData?.script?.title ?? 'Trending Topic'

        updateShort(newId, {
          topic: topicName,
          status: 'draft',
          scriptData: managerData ?? undefined,
        })

        setCurrentScreen('script-review')
      } else {
        const errMsg = result?.error ?? result?.response?.message ?? 'Failed to generate script. Please try again.'
        setError(errMsg)
        updateShort(newId, { status: 'draft', topic: 'Generation failed' })
      }
    } catch (err) {
      stopLoadingAnimation()
      setIsGenerating(false)
      setActiveAgentId(null)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      updateShort(newId, { status: 'draft', topic: 'Generation failed' })
    }
  }, [startLoadingAnimation, stopLoadingAnimation, updateShort])

  // ── Render Video ──
  const handleRenderVideo = useCallback(async (item: ShortItem) => {
    setError(null)
    setIsRendering(true)
    setActiveAgentId(VIDEO_PRODUCER_ID)
    startLoadingAnimation(LOADING_STEPS_RENDER)

    updateShort(item.id, { status: 'rendering', scriptData: item.scriptData })

    try {
      const script = item.scriptData?.script
      const scenes = Array.isArray(script?.scenes) ? script.scenes : []
      const scenesText = scenes.map(s => `Scene ${s.scene_number ?? 0}: [Visual: ${s.visual_direction ?? ''}] "${s.narration ?? ''}" (${s.duration_seconds ?? 0}s, mood: ${s.music_mood ?? 'neutral'})`).join('\n')
      const message = `Render a YouTube Short video with the following script:\n\nTitle: ${script?.title ?? item.topic}\nDescription: ${script?.description ?? ''}\n\nScenes:\n${scenesText}\n\nFull script: ${script?.full_script ?? ''}\n\nTags: ${Array.isArray(script?.tags) ? script.tags.join(', ') : ''}`

      const result = await callAIAgent(message, VIDEO_PRODUCER_ID)

      stopLoadingAnimation()
      setIsRendering(false)
      setActiveAgentId(null)

      if (result.success) {
        let data = safeParseJson(result?.response?.result) as Record<string, unknown> | null
        if (!data || typeof data !== 'object') {
          data = safeParseJson(result?.response) as Record<string, unknown> | null
        }

        const videoData = data as unknown as VideoProducerResponse | null
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs!.artifact_files : []

        updateShort(item.id, {
          status: 'rendered',
          videoData: videoData ?? undefined,
          artifactFiles: artifactFiles.length > 0 ? artifactFiles : undefined,
        })

        setCurrentScreen('video-preview')
      } else {
        const errMsg = result?.error ?? result?.response?.message ?? 'Failed to render video. Please try again.'
        setError(errMsg)
        updateShort(item.id, { status: 'draft' })
      }
    } catch (err) {
      stopLoadingAnimation()
      setIsRendering(false)
      setActiveAgentId(null)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      updateShort(item.id, { status: 'draft' })
    }
  }, [startLoadingAnimation, stopLoadingAnimation, updateShort])

  // ── Publish ──
  const handlePublish = useCallback(async (item: ShortItem, title: string, desc: string, tags: string[], channel: string) => {
    setError(null)
    setIsPublishing(true)
    setActiveAgentId(YOUTUBE_PUBLISHER_ID)
    startLoadingAnimation(LOADING_STEPS_PUBLISH)

    updateShort(item.id, { status: 'publishing' })

    try {
      const videoUrl = item.videoData?.video_url ?? (Array.isArray(item.artifactFiles) && item.artifactFiles.length > 0 ? item.artifactFiles[0]?.file_url : '') ?? ''
      const message = `Publish this video to YouTube:\n\nVideo URL: ${videoUrl}\nTitle: ${title}\nDescription: ${desc}\nTags: ${tags.join(', ')}\nChannel: ${channel || 'default'}\nPrivacy: public\n\nMake this a YouTube Short with #Shorts in the description.`

      const result = await callAIAgent(message, YOUTUBE_PUBLISHER_ID)

      stopLoadingAnimation()
      setIsPublishing(false)
      setActiveAgentId(null)

      if (result.success) {
        let data = safeParseJson(result?.response?.result) as Record<string, unknown> | null
        if (!data || typeof data !== 'object') {
          data = safeParseJson(result?.response) as Record<string, unknown> | null
        }

        const publishData = data as unknown as YouTubePublisherResponse | null

        updateShort(item.id, {
          status: 'published',
          publishData: publishData ?? undefined,
        })
      } else {
        const errMsg = result?.error ?? result?.response?.message ?? 'Failed to publish. Please try again.'
        setError(errMsg)
        updateShort(item.id, { status: 'rendered' })
      }
    } catch (err) {
      stopLoadingAnimation()
      setIsPublishing(false)
      setActiveAgentId(null)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      updateShort(item.id, { status: 'rendered' })
    }
  }, [startLoadingAnimation, stopLoadingAnimation, updateShort])

  const handleSelectShort = useCallback((item: ShortItem) => {
    // For sample items, add them to shorts if not already there
    if (item.id.startsWith('sample-') && !shorts.find(s => s.id === item.id)) {
      setShorts(prev => [item, ...prev])
    }
    setSelectedShortId(item.id)
    setError(null)
    if (item.status === 'published' || item.status === 'rendered') {
      setCurrentScreen('video-preview')
    } else if (item.status === 'draft' && item.scriptData) {
      setCurrentScreen('script-review')
    } else {
      setCurrentScreen('dashboard')
    }
  }, [shorts])

  const handleDeleteShort = useCallback((id: string) => {
    setShorts(prev => prev.filter(s => s.id !== id))
    if (selectedShortId === id) {
      setSelectedShortId(null)
      setCurrentScreen('dashboard')
    }
  }, [selectedShortId])

  const handleSaveSettings = useCallback((s: AppSettings) => {
    setSettings(s)
  }, [])

  const navigateTo = useCallback((screen: ScreenType) => {
    setCurrentScreen(screen)
    setError(null)
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <RiLoader4Line className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen gradient-bg text-foreground">
        <NavBar
          currentScreen={currentScreen}
          onNavigate={navigateTo}
          sampleData={sampleData}
          onToggleSample={setSampleData}
        />

        <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6">
            <div className="min-w-0">
              {currentScreen === 'dashboard' && (
                <DashboardScreen
                  shorts={shorts}
                  onGenerate={handleGenerate}
                  onSelectShort={handleSelectShort}
                  isGenerating={isGenerating}
                  loadingStep={loadingStep}
                  error={error}
                  sampleData={sampleData}
                  onDeleteShort={handleDeleteShort}
                />
              )}

              {currentScreen === 'script-review' && selectedShort && (
                <ScriptReviewScreen
                  item={selectedShort}
                  onBack={() => navigateTo('dashboard')}
                  onRenderVideo={handleRenderVideo}
                  isRendering={isRendering}
                  loadingStep={loadingStep}
                  error={error}
                />
              )}

              {currentScreen === 'video-preview' && selectedShort && (
                <VideoPreviewScreen
                  item={selectedShort}
                  onBack={() => navigateTo('dashboard')}
                  onBackToScript={() => navigateTo('script-review')}
                  onPublish={handlePublish}
                  onReRender={handleRenderVideo}
                  isPublishing={isPublishing}
                  loadingStep={loadingStep}
                  error={error}
                />
              )}

              {currentScreen === 'settings' && (
                <SettingsScreen
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onBack={() => navigateTo('dashboard')}
                />
              )}

              {/* Fallback if no selected short on review/preview screens */}
              {(currentScreen === 'script-review' || currentScreen === 'video-preview') && !selectedShort && (
                <div className="text-center py-16 space-y-4">
                  <RiVideoLine className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm text-muted-foreground font-mono">No short selected. Go back to the dashboard.</p>
                  <Button variant="outline" onClick={() => navigateTo('dashboard')} className="font-mono text-xs border-border/30">
                    <RiArrowLeftLine className="w-3.5 h-3.5 mr-1.5" />
                    Dashboard
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar - Agent Status */}
            <aside className="hidden lg:block space-y-4">
              <AgentStatusPanel activeAgentId={activeAgentId} />
            </aside>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
