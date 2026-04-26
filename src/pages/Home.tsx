import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { loadSavedGames, deleteGame, type SavedGame } from "@/lib/savedGames";
import { getOrCreateKeyPair } from "@/lib/crypto";

function generateGameId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

const Home = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md space-y-6 p-4">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading text-primary tracking-wider">Power</h1>
          <p className="text-muted-foreground font-body">Solar power analysis tool</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
