// ============================= Dashboard.tsx ==============================
// Painel principal — redesign AV3
// Seções por subtipo com imagens holográficas e métricas
// ==========================================================================

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import Navbar from "../../components/Navbar";
import styles from "./Dashboard.module.css";
import { SubtipoAeronave, StatusEtapa, StatusPeca } from "../../types";
import type { Aeronave, Etapa, Peca, Funcionario } from "../../types";
import { NivelPermissao } from "../../types";
import api from "../../services/api";

import bizjet from "../../assets/aeronave/bizjet.png";
import comercialAirliner from "../../assets/aeronave/comercial_airliner.png";
import fighterJet from "../../assets/aeronave/fighter_jet.png";
import militaryAircraft from "../../assets/aeronave/military_aircraft.png"

// ─── Helpers ─────────────────────────────────────────────────

function saudacao(): string {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

function dataAtual(): string {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });
}

function alertasPrazo(aeronaves: Aeronave[]): number {
  const limite = new Date();
  limite.setDate(limite.getDate() + 30);
  return aeronaves.filter((a) => new Date(a.dataEntrega) <= limite).length;
}

// ─── Componente ──────────────────────────────────────────────

// ─── Card de subtipo ─────────────────────────────────────

interface SubtipoCardProps {
  label: string;
  imagem: string;
  quantidade: number;
  subtipo: string;
  onNavigate: () => void;
}

function SubtipoCard({ label, imagem, quantidade, subtipo, onNavigate }: SubtipoCardProps) {
  return (
    <div
      className={styles.subtipoCard}
      onClick={onNavigate}
      title={`Ver aeronaves: ${label}`}
      data-subtipo={subtipo}
    >
      <div className={styles.subtipoImgWrap}>
        <img src={imagem} alt={label} className={styles.subtipoImg} />
        <div className={styles.subtipoGlow} />
      </div>
      <div className={styles.subtipoInfo}>
        <span className={styles.subtipoQtd}>{quantidade}</span>
        <span className={styles.subtipoLabel}>{label}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { usuarioLogado, isAdmin } = useApp();

  const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);

  useEffect(() => {
    api.get<Aeronave[]>("/aeronaves").then(async (r) => {
      setAeronaves(r.data);
      if (isAdmin()) {
        api.get<Funcionario[]>("/funcionarios").then((f) => setFuncionarios(f.data));
      }
      const etapasAll: Etapa[] = [];
      const pecasAll: Peca[] = [];
      for (const a of r.data) {
        const det = await api.get(`/aeronaves/${a.codigo}`);
        etapasAll.push(...(det.data.etapas ?? []));
        pecasAll.push(...(det.data.pecas ?? []));
      }
      setEtapas(etapasAll);
      setPecas(pecasAll);
    });
  }, []);

  // ─── Métricas por subtipo ───────────────────────────────
  const bySubtipo = (sub: string) => aeronaves.filter((a) => a.subtipo === sub);
  const aviaoDeLinha    = bySubtipo(SubtipoAeronave.AVIAO_LINHA);
  const jatoCorporativo = bySubtipo(SubtipoAeronave.JATO_CORPORATIVO);
  const aviaoDeCombate  = bySubtipo(SubtipoAeronave.AVIAO_COMBATE);
  const cargueiroMilitar = bySubtipo(SubtipoAeronave.CARGUEIRO_MILITAR);

  // ─── Métricas gerais ────────────────────────────────────
  const etapasAndamento = etapas.filter((e) => e.status === StatusEtapa.ANDAMENTO).length;
  const pecasProntas = pecas.filter((p) => p.status === StatusPeca.PRONTA).length;
  const prazos = alertasPrazo(aeronaves);
  const operadores     = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.OPERADOR).length;
  const engenheiros    = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.ENGENHEIRO).length;
  const administradores = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.ADMINISTRADOR).length;

  return (
    <div className={styles.root}>
      <Navbar />

      <div className={styles.pagina}>

        {/* ─── Cabeçalho de boas-vindas ─────────────────── */}
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.saudacao}>
              {saudacao()}, <strong>{usuarioLogado?.nome?.split(" ")[0]}</strong>
            </p>
            <p className={styles.dataAtual}>{dataAtual()}</p>
          </div>

          {/* Alertas de prazo */}
          {prazos > 0 && (
            <div className={styles.alerta} onClick={() => navigate("/aeronaves")}>
              <span className={styles.alertaIcone}>⚠</span>
              <span>
                {prazos} aeronave{prazos > 1 ? "s" : ""} com entrega nos próximos 30 dias
              </span>
            </div>
          )}
        </header>

        {/* ─── KPIs rápidos ─────────────────────────────── */}
        <section className={styles.kpis}>
          <div className={styles.kpi}>
            <span className={styles.kpiValor}>{aeronaves.length}</span>
            <span className={styles.kpiLabel}>Aeronaves em produção</span>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpiValor}>{etapasAndamento}</span>
            <span className={styles.kpiLabel}>Etapas em andamento</span>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpiValor}>{pecasProntas}</span>
            <span className={styles.kpiLabel}>Peças prontas</span>
          </div>
        </section>


        {/* ─── Aeronaves: Comercial | Militar ──────────── */}
        <div className={styles.blocoAeronaves}>
  
          {/* Comercial */}
          <section className={styles.secao}>
            <div className={styles.secaoHeader}>
              <span className={styles.secaoBadge} data-tipo="comercial">COMERCIAL</span>
              <h2 className={styles.secaoTitulo}>Aviação Comercial</h2>
              <span className={styles.secaoTotal}>{aviaoDeLinha.length + jatoCorporativo.length} aeronaves</span>
            </div>
            <div className={styles.subtiposGrid}>
              <SubtipoCard label="Avião de Linha" imagem={comercialAirliner} quantidade={aviaoDeLinha.length} subtipo={SubtipoAeronave.AVIAO_LINHA} onNavigate={() => navigate("/aeronaves")} />
              <SubtipoCard label="Jato Corporativo" imagem={bizjet} quantidade={jatoCorporativo.length} subtipo={SubtipoAeronave.JATO_CORPORATIVO} onNavigate={() => navigate("/aeronaves")} />
            </div>
          </section>
  
          {/* Divisória */}
          <div className={styles.divisoria} />
  
          {/* Militar */}
          <section className={styles.secao}>
            <div className={styles.secaoHeader}>
              <span className={styles.secaoBadge} data-tipo="militar">MILITAR</span>
              <h2 className={styles.secaoTitulo}>Aviação Militar</h2>
              <span className={styles.secaoTotal}>{aviaoDeCombate.length + cargueiroMilitar.length} aeronaves</span>
            </div>
            <div className={styles.subtiposGrid}>
              <SubtipoCard label="Avião de Combate" imagem={fighterJet} quantidade={aviaoDeCombate.length} subtipo={SubtipoAeronave.AVIAO_COMBATE} onNavigate={() => navigate("/aeronaves")} />
              <SubtipoCard label="Cargueiro Militar" imagem={militaryAircraft} quantidade={cargueiroMilitar.length} subtipo={SubtipoAeronave.CARGUEIRO_MILITAR} onNavigate={() => navigate("/aeronaves")} />
            </div>
          </section>
  
        </div>
  
        {/* ─── Admin: Funcionarios ───────────────────────────────────────── */}
         {isAdmin() && (
          <div className={styles.secaoAdmin} onClick={() => navigate("/funcionarios")}>
            <span className={styles.secaoBadge} data-tipo="admin">ADMIN</span>
            <div className={styles.funcMetricas}>
              <div className={styles.funcItem}>
                <span className={styles.funcValor}>{funcionarios.length}</span>
                <span className={styles.funcLabel}>Funcionários</span>
              </div>
              <div className={styles.funcDivisor} />
              <div className={styles.funcItem}>
                <span className={styles.funcValor}>{operadores}</span>
                <span className={styles.funcLabel}>Operadores</span>
              </div>
              <div className={styles.funcDivisor} />
              <div className={styles.funcItem}>
                <span className={styles.funcValor}>{engenheiros}</span>
                <span className={styles.funcLabel}>Engenheiros</span>
              </div>
              <div className={styles.funcDivisor} />
              <div className={styles.funcItem}>
                <span className={styles.funcValor}>{administradores}</span>
                <span className={styles.funcLabel}>Admins</span>
              </div>
              <span className={styles.funcSeta}>→</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}