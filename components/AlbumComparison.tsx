"use client";

import { Album } from "@/lib/album-types";
import Image from "next/image";
import Card from "./ui/Card";
import { isValidImageUrl } from "@/lib/image-utils";

interface AlbumComparisonProps {
  newAlbum: Album;
  comparisonAlbum: Album;
  currentStep: number;
  totalSteps: number;
  onChoice: (winnerId: string) => void;
}

export default function AlbumComparison({
  newAlbum,
  comparisonAlbum,
  currentStep,
  totalSteps,
  onChoice,
}: AlbumComparisonProps) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-6 max-w-4xl w-full">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Album Comparison
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {currentStep} of {totalSteps}
            </span>
          </div>
          <div className="bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
            <div
              className="bg-slate-900 dark:bg-slate-100 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Comparison Cards */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* New Album */}
          <div
            onClick={() => onChoice(newAlbum.id)}
            className="group cursor-pointer"
          >
            <Card className="hover:shadow-lg transition-shadow p-3">
              <div className="mb-2">
                <span className="inline-block px-2 py-0.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium rounded-full">
                  New
                </span>
              </div>
              
              {isValidImageUrl(newAlbum.artUrl) ? (
                <div className="mb-2 aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden">
                  {newAlbum.artUrl!.startsWith('/') ? (
                    <Image
                      src={newAlbum.artUrl!}
                      alt={newAlbum.title}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={newAlbum.artUrl!}
                      alt={newAlbum.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ) : (
                <div className="mb-2 aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                  <span className="text-3xl">🎵</span>
                </div>
              )}
              
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5 line-clamp-1">
                {newAlbum.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 line-clamp-1">
                {newAlbum.artist}
              </p>
              
              <button className="w-full py-1.5 px-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity">
                Choose
              </button>
            </Card>
          </div>

          {/* Comparison Album */}
          <div
            onClick={() => onChoice(comparisonAlbum.id)}
            className="group cursor-pointer"
          >
            <Card className="hover:shadow-lg transition-shadow p-3">
              <div className="mb-2">
                <span className="inline-block px-2 py-0.5 bg-slate-700 dark:bg-slate-300 text-white dark:text-slate-900 text-xs font-medium rounded-full">
                  {comparisonAlbum.score.toFixed(1)}
                </span>
              </div>
              
              {isValidImageUrl(comparisonAlbum.artUrl) ? (
                <div className="mb-2 aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden">
                  {comparisonAlbum.artUrl!.startsWith('/') ? (
                    <Image
                      src={comparisonAlbum.artUrl!}
                      alt={comparisonAlbum.title}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={comparisonAlbum.artUrl!}
                      alt={comparisonAlbum.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ) : (
                <div className="mb-2 aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                  <span className="text-3xl">🎵</span>
                </div>
              )}
              
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5 line-clamp-1">
                {comparisonAlbum.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 line-clamp-1">
                {comparisonAlbum.artist}
              </p>
              
              <button className="w-full py-1.5 px-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity">
                Choose
              </button>
            </Card>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
          Which album do you prefer?
        </p>
      </div>
    </div>
  );
}
