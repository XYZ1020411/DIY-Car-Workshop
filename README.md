# DIY 車輛工坊

React + Vite 工程設計模擬器。支援 2D 自由拼裝、3D 結構檢視、材料倉庫、自訂坡道與障礙物、Matter.js 基礎剛體物理測試、本機存檔及 JSON 匯出。

## 開發
`npm install`
`npm run dev`

## 建置
`npm run build`

## 部署
可使用 Cloudflare Pages，框架選擇 Vite，Build command 為 `npm run build`，Build output directory 為 `dist`。

## 注意
物理模擬是概念性設計工具，不是工程認證。真實承重、材料強度、螺絲連接與懸吊結構需另行計算與測試。

部署使用 Cloudflare Pages：建置指令 `npm run build`，輸出目錄 `dist`。
