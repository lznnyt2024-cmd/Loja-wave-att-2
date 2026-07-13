import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background mt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-3 group inline-flex mb-6">
              <div className="bg-primary rounded-lg w-10 h-10 flex items-center justify-center transition-transform group-hover:scale-105">
                <span className="font-display font-black text-primary-foreground text-xl">W</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="notranslate font-display font-black text-2xl uppercase tracking-tighter" translate="no">
                  Wave Roleplay
                </span>
                <CheckCircle2 className="w-4 h-4 text-primary fill-primary/20" />
              </div>
            </Link>

            <p className="font-mono text-sm text-muted-foreground max-w-sm leading-relaxed">
              A loja oficial da <span className="notranslate" translate="no">Wave Roleplay</span>. Todas as compras realizadas por este site são oficiais. Não nos responsabilizamos por transações realizadas com terceiros.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-foreground mb-6">
              Navegação
            </h3>

            <ul className="space-y-4 font-mono text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Início
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-foreground mb-6">
              Suporte
            </h3>

            <ul className="space-y-4 font-mono text-sm text-muted-foreground">
              <li>
                <a 
                  href="https://discord.gg/REwW9fm59"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  Discord do Servidor
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">
                  Termos de Serviço
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition-colors">
                  Política de Reembolso
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-muted-foreground/60">
          <p>
            © {new Date().getFullYear()} <span className="notranslate" translate="no">Wave Roleplay</span>. Todos os direitos reservados.
          </p>
          <p>Não afiliado à Rockstar Games ou Take-Two Interactive.</p>
        </div>
      </div>
    </footer>
  );
}