import { useState } from "react";
import Header from "./components/Header";
import PurchasesSection from "./components/PurchasesSection";
import ProductsSection from "./components/ProductsSection";

function App() {
  const [purchasesVersion, setPurchasesVersion] = useState(0);

  return (
    <main className="min-h-screen bg-[#0a0d12] text-[#e9edf2]">
      <Header />

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:40px_40px]" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:py-24">
          <p className="font-['DM_Mono'] text-xs uppercase tracking-[0.2em] text-[#b8f22d]">
            // sua inflação de verdade
          </p>

          <h1 className="mt-5 max-w-3xl text-5xl font-extrabold leading-[0.95] tracking-[-0.05em] md:text-7xl">
            QUANTO SUBIU
            <br />
            <span className="text-[#b8f22d]">A SUA COMPRA?</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-400">
            Registre o que você compra no mercado e veja quanto cada produto subiu e onde
            ele sai mais barato.
          </p>

          <a
            href="#compras"
            className="mt-9 inline-block bg-[#b8f22d] px-5 py-4 text-xs font-extrabold uppercase tracking-wider text-[#0a0d12] transition hover:bg-white"
          >
            Registrar compra
          </a>
        </div>
      </section>

      <PurchasesSection onChange={() => setPurchasesVersion((version) => version + 1)} />
      <ProductsSection version={purchasesVersion} />
    </main>
  );
}

export default App;
