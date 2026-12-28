import styles from './App.module.css';

export function App() {
  return (
    <div className="app-container">
      <header className={styles.header}>
        <h1 className={styles.title}>精品商店</h1>
      </header>

      <main>
        <section className={styles.placeholder} aria-label="專案初始化狀態">
          <h2 className={styles.placeholderTitle}>專案架構初始化完成</h2>
          <p className={styles.placeholderText}>
            React + TypeScript + Vite + Zustand 與 CSS Design Tokens 已就緒，準備進入下一階段開發。
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;

