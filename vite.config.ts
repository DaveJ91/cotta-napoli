import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react-vendor", test: /node_modules\/(react|react-dom|scheduler)\// },
            { name: "firebase-auth", test: /node_modules\/@?firebase\/auth/ },
            { name: "firebase-firestore", test: /node_modules\/@?firebase\/firestore/ },
            { name: "firebase-core", test: /node_modules\/(@?firebase\/|idb)/ },
            { name: "supabase", test: /node_modules\/@supabase\// },
            { name: "motion", test: /node_modules\/(framer-motion|motion-dom|motion-utils)/ },
            { name: "leaflet", test: /node_modules\/leaflet/ },
            { name: "pizzas-data", test: /src\/data\/pizzas\.ts/ },
            { name: "reviews-data", test: /src\/data\/reviewsCache\.json/ },
          ],
        },
      },
    },
  },
});
