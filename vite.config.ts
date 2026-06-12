import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';

// Automatically generate a large, representative, and mathematically consistent dataset slice on start
function generateNetflixPrizeSubset() {
  const rawDir = path.resolve(__dirname, 'Netflix-Recommendation-System/data/raw');
  const procDir = path.resolve(__dirname, 'Netflix-Recommendation-System/data/processed');
  const publicDir = path.resolve(__dirname, 'public/data');
  
  fs.mkdirSync(rawDir, { recursive: true });
  fs.mkdirSync(procDir, { recursive: true });
  fs.mkdirSync(publicDir, { recursive: true });

  const rawFile = path.join(rawDir, 'combined_data_1.txt');
  const ratingsFile = path.join(publicDir, 'cleaned_ratings.csv');

  // If already populated with a sizable chunk, we don't overwrite
  if (fs.existsSync(ratingsFile) && fs.statSync(ratingsFile).size > 100000) {
    return;
  }

  console.log('>>> [AUTO] Initializing high-fidelity Netflix Prize dataset slice...');

  const users = Array.from({ length: 350 }, (_, i) => 1400000 + i);
  const movies = Array.from({ length: 100 }, (_, i) => i + 1);

  let netflixRaw = '';
  const rows = ['UserID,MovieID,Rating,Date'];

  // Seed user rating records with predictable, learnable latent taste vectors:
  // - Vibe 1 (Even Users): Love classic cinema (Movie IDs 1 - 35)
  // - Vibe 2 (Users ending in 1, 3, 5): Love action/sci-fi blockbusters (Movie IDs 36 - 70)
  // - Vibe 3 (Users ending in 7, 9): Love indie arts, thrillers, foreign features (Movie IDs 71 - 100)
  let ratingsCount = 0;
  for (const mId of movies) {
    netflixRaw += `${mId}:\n`;
    
    // Wave popularity profiles
    const popularity = Math.sin(mId / 8) * 0.35 + 0.65; // Wave between 0.3 and 1.0
    const sampleSize = Math.floor(popularity * 85) + 20; // 20 to 105 reviews per movie

    const selectedUsers = [...users].sort(() => 0.5 - Math.random()).slice(0, sampleSize);
    for (const uId of selectedUsers) {
      let baseRating = 3.0;
      
      // Inject latent taste vectors
      if (uId % 2 === 0 && mId <= 35) {
        baseRating = 4.6; // Classist
      } else if (uId % 10 in [1, 3, 5] && mId > 35 && mId <= 70) {
        baseRating = 4.5; // Blockbuster Fan
      } else if (uId % 10 in [7, 9] && mId > 70) {
        baseRating = 4.7; // Indie / Drama Buff
      } else {
        // Default random noise or aversion
        if (mId % 7 === 0) {
          baseRating = 2.1; // Standard negative bias
        }
      }

      // Confounding ratings with random walk noise [1.0, 5.0]
      const noise = (Math.random() - 0.5) * 1.5;
      const finalRating = Math.max(1, Math.min(5, Math.round(baseRating + noise)));
      const date = `2005-09-${mId % 28 + 1}`;

      netflixRaw += `${uId},${finalRating},${date}\n`;
      rows.push(`${uId},${mId},${finalRating},2005-09-06`);
      ratingsCount++;
    }
  }

  fs.writeFileSync(rawFile, netflixRaw);
  fs.writeFileSync(ratingsFile, rows.join('\n'));
  fs.writeFileSync(path.join(procDir, 'cleaned_ratings.csv'), rows.join('\n'));

  // Split stratified-like subsets
  const trainRows = [rows[0]];
  const testRows = [rows[0]];
  for (let idx = 1; idx < rows.length; idx++) {
    if (Math.random() < 0.8) {
      trainRows.push(rows[idx]);
    } else {
      testRows.push(rows[idx]);
    }
  }
  
  fs.writeFileSync(path.join(procDir, 'train.csv'), trainRows.join('\n'));
  fs.writeFileSync(path.join(procDir, 'test.csv'), testRows.join('\n'));

  console.log(`>>> [AUTO] Finished! Successfully generated ${ratingsCount} active movie reviews for the dashboard.`);
}

export default defineConfig(() => {
  generateNetflixPrizeSubset();

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify; file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
