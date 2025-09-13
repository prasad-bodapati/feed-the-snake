import { useState, useEffect, useCallback } from "react";
import { useSnakeGame } from "@/lib/stores/useSnakeGame";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HighScoreAPI from "@/lib/api/highScores";
import type { HighScore } from "@shared/schema";
import { DifficultyLevel } from "@/lib/game/types";

const BACKGROUND_COLORS = {
  black: '#000000',
  white: '#ffffff',
  gray: '#6b7280',
  darkBlue: '#1e3a8a',
  darkGreen: '#14532d'
};

const DIFFICULTY_COLORS = {
  easy: '#22c55e',
  medium: '#eab308', 
  hard: '#ef4444'
};

interface LeaderboardProps {
  onClose: () => void;
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const { backgroundColor } = useSnakeGame();
  const [globalScores, setGlobalScores] = useState<HighScore[]>([]);
  const [personalScores, setPersonalScores] = useState<HighScore[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('global');

  const fetchGlobalScores = useCallback(async (difficulty?: DifficultyLevel) => {
    try {
      const scores = await HighScoreAPI.getTopHighScores(
        10, 
        difficulty
      );
      setGlobalScores(scores);
    } catch (err) {
      console.error("Failed to fetch global scores:", err);
      setError("Failed to load global leaderboard");
    }
  }, []);

  const fetchPersonalScores = useCallback(async (name: string) => {
    if (!name.trim()) {
      setPersonalScores([]);
      return;
    }
    
    try {
      const scores = await HighScoreAPI.getPlayerHighScores(name.trim(), 10);
      setPersonalScores(scores);
    } catch (err) {
      console.error("Failed to fetch personal scores:", err);
      setPersonalScores([]);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        await fetchGlobalScores(selectedDifficulty === 'all' ? undefined : selectedDifficulty as DifficultyLevel);
        if (activeTab === 'personal' && playerName) {
          await fetchPersonalScores(playerName);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedDifficulty, activeTab, playerName, fetchGlobalScores, fetchPersonalScores]);

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: '2-digit'
    });
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === 'personal' && playerName) {
      fetchPersonalScores(playerName);
    }
  };

  const ScoreRow = ({ score, index, isPersonal = false }: { score: HighScore; index: number; isPersonal?: boolean }) => (
    <div 
      key={score.id}
      className={`flex items-center justify-between py-3 px-4 rounded-lg ${
        index < 3 && !isPersonal 
          ? index === 0 ? 'bg-yellow-500/20 border border-yellow-500/30' 
            : index === 1 ? 'bg-gray-400/20 border border-gray-400/30'
            : 'bg-amber-600/20 border border-amber-600/30'
          : 'bg-gray-700/30'
      }`}
    >
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-8 h-8">
          {!isPersonal && index < 3 ? (
            <span className="text-2xl">
              {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
            </span>
          ) : (
            <span className="text-gray-400 font-bold">#{index + 1}</span>
          )}
        </div>
        
        <div>
          <div className="text-white font-semibold text-lg">{score.playerName}</div>
          <div className="flex items-center space-x-2 text-sm text-gray-300">
            <span 
              className="px-2 py-1 rounded text-xs font-medium"
              style={{ 
                backgroundColor: `${DIFFICULTY_COLORS[score.difficulty as keyof typeof DIFFICULTY_COLORS]}20`,
                color: DIFFICULTY_COLORS[score.difficulty as keyof typeof DIFFICULTY_COLORS]
              }}
            >
              {score.difficulty.toUpperCase()}
            </span>
            <span>{formatDate(score.createdAt)}</span>
          </div>
        </div>
      </div>
      
      <div className="text-right">
        <div className="text-xl font-bold text-white">{score.score}</div>
        <div className="text-xs text-gray-400 space-x-2">
          <span>🐍{score.snakeLength}</span>
          <span>⏱️{formatTime(score.playTime)}</span>
          {score.powerUpsUsed > 0 && <span>⚡{score.powerUpsUsed}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <div 
      className="w-full h-full flex items-center justify-center p-4"
      style={{ backgroundColor: BACKGROUND_COLORS[backgroundColor as keyof typeof BACKGROUND_COLORS] }}
    >
      <Card className="w-full max-w-2xl bg-black/90 border-blue-500">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-blue-400 mb-4">
            🏆 Leaderboard
          </CardTitle>
          
          <div className="flex items-center justify-center space-x-4">
            <Select 
              value={selectedDifficulty} 
              onValueChange={(value: DifficultyLevel | 'all') => setSelectedDifficulty(value)}
            >
              <SelectTrigger className="w-40 bg-gray-800 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                <SelectItem value="all" className="text-white hover:bg-gray-700">
                  All Difficulties
                </SelectItem>
                <SelectItem value="easy" className="text-white hover:bg-gray-700">
                  Easy
                </SelectItem>
                <SelectItem value="medium" className="text-white hover:bg-gray-700">
                  Medium
                </SelectItem>
                <SelectItem value="hard" className="text-white hover:bg-gray-700">
                  Hard
                </SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              onClick={onClose}
              variant="outline"
              className="bg-transparent border-gray-600 text-white hover:bg-gray-800"
            >
              Back to Menu
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
              <TabsTrigger value="global" className="text-white data-[state=active]:bg-blue-600">
                Global Top 10
              </TabsTrigger>
              <TabsTrigger value="personal" className="text-white data-[state=active]:bg-blue-600">
                Personal Scores
              </TabsTrigger>
            </TabsList>

            <TabsContent value="global" className="mt-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="text-white">Loading leaderboard...</div>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <div className="text-red-400">{error}</div>
                </div>
              ) : globalScores.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400">No high scores yet!</div>
                  <div className="text-sm text-gray-500 mt-2">Be the first to set a record!</div>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {globalScores.map((score, index) => (
                    <ScoreRow key={score.id} score={score} index={index} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="personal" className="mt-6">
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Enter your name to see personal scores"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                  maxLength={20}
                />
              </div>
              
              {personalScores.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400">
                    {playerName ? "No scores found for this player" : "Enter your name above"}
                  </div>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {personalScores.map((score, index) => (
                    <ScoreRow key={score.id} score={score} index={index} isPersonal={true} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}