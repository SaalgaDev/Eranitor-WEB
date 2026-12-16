import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, forkJoin } from 'rxjs';
import { CicloService, erroCiclo } from './ciclo.service';
import { CicloAtual, Configuracao, MateriaRegistrada, MateriaItem, Pagina, ResumoCiclo, ResumoExecucao, DetalheExecucao } from './ciclo.models';
import { ExecucaoComponent } from './execucao.component';
import { ConfirmService } from '../../services/confirm.service';
@Component({ selector: 'app-ciclo', standalone: true, imports: [CommonModule, FormsModule, RouterLink, ExecucaoComponent], templateUrl: './ciclo.component.html', styleUrl: './ciclo.component.scss' })
export class CicloComponent implements OnInit {
  private readonly api = inject(CicloService);
  private readonly confirm = inject(ConfirmService);
  private readonly destroy = inject(DestroyRef);
  atual: CicloAtual | null = null;
  materias: MateriaRegistrada[] = [];
  config: Configuracao = { disponibilidadeHoras: 1, materias: [] };
  editando = false; loadFailed = false; loading = false; busy = false; erro = ''; aviso = '';
  historico: Pagina<ResumoCiclo> | null = null;
  execucoes: Pagina<ResumoExecucao> | null = null;
  selecionado: ResumoCiclo | null = null;
  detalhe: DetalheExecucao | null = null;
  historyLoading = false; executionLoading = false; detailLoading = false;
  private generation = 0; private historyGeneration = 0; private executionGeneration = 0; private detailGeneration = 0;
  private destroyed = false;
  constructor() { this.destroy.onDestroy(() => { this.destroyed = true; }); }
  ngOnInit() { this.carregar(); this.carregarHistorico(); }
  atualizar() {
    if (this.busy || this.loading) return;
    this.erro = ''; this.aviso = ''; this.limparSelecao(); this.carregar(); this.carregarHistorico();
  }
  carregar() {
    const generation = ++this.generation; this.loading = true;
    forkJoin({ atual: this.api.atual(), materias: this.api.materias() }).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: value => { if (generation !== this.generation) return; this.loadFailed = false; this.atual = value.atual; this.materias = value.materias.filter(m => m.ativa); this.loading = false; this.busy = false; },
      error: e => { if (generation !== this.generation) return; this.loadFailed = true; this.erro = erroCiclo(e); this.loading = false; this.busy = false; }
    });
  }
  editar() {
    if (this.busy || this.loading || this.loadFailed) return;
    this.config = { disponibilidadeHoras: this.atual?.disponibilidadeHoras ?? 1, materias: this.atual?.materias.map(m => ({ materiaId: m.materiaId!, dificuldade: m.dificuldade, conteudo: m.conteudo })) ?? [] };
    this.editando = true;
    setTimeout(() => { if (!this.destroyed) document.getElementById('horas')?.focus(); });
  }
  adicionar(id: string) { const materiaId = Number(id); if (this.config.materias.length < 40 && this.materias.some(m => m.idMateria === materiaId) && !this.config.materias.some(m => m.materiaId === materiaId)) this.config.materias.push({ materiaId, dificuldade: 1, conteudo: 1 }); }
  mover(index: number, delta: number) { const next = index + delta; if (next >= 0 && next < this.config.materias.length) [this.config.materias[index], this.config.materias[next]] = [this.config.materias[next], this.config.materias[index]]; }
  nome(id: number) { return this.materias.find(m => m.idMateria === id)?.nome ?? this.atual?.materias.find(m => m.materiaId === id)?.nome ?? 'Matéria indisponível'; }
  disponivel(id: number) { return !this.config.materias.some(m => m.materiaId === id); }
  get valido() {
    const range = (v: number, max: number) => Number.isInteger(v) && v >= 1 && v <= max;
    return range(this.config.disponibilidadeHoras, 40) && this.config.materias.length >= 1 && this.config.materias.length <= 40 && new Set(this.config.materias.map(m => m.materiaId)).size === this.config.materias.length && this.config.materias.every(m => range(m.dificuldade, 5) && range(m.conteudo, 5) && this.materias.some(s => s.idMateria === m.materiaId));
  }
  salvar() { if (!this.valido || this.busy || this.loading || this.loadFailed) return; this.mutar(this.atual ? this.api.substituir(this.config) : this.api.criar(this.config), 'Configuração salva. Alterações passam a valer na próxima execução.'); }
  concluir(id: number) { if (this.busy || this.loading || this.loadFailed) return; this.mutar(this.api.concluir(id), 'Sessão concluída. O ciclo foi atualizado.'); }
  async arquivar() {
    if (!this.atual || this.busy || this.loading) return;
    this.busy = true;
    const pending = this.atual.execucaoAtual.totalSessoes - this.atual.execucaoAtual.sessoesConcluidas;
    const ok = await this.confirm.ask('Arquivar ciclo?', pending ? `Há ${pending} sessões pendentes. Elas serão mantidas como pendentes no histórico. O arquivamento é definitivo.` : 'O histórico será preservado. O arquivamento é definitivo.', 'Arquivar ciclo');
    if (this.destroyed) return;
    if (!ok) { this.busy = false; return; }
    this.mutar(this.api.arquivar(pending > 0), 'Ciclo arquivado. O histórico foi preservado.');
  }
  private mutar(request: Observable<unknown>, message: string) {
    this.busy = true; this.erro = ''; ++this.generation;
    request.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => { this.editando = false; this.aviso = message; this.limparSelecao(); this.carregar(); this.carregarHistorico(); },
      error: e => { this.erro = erroCiclo(e); this.aviso = ''; this.limparSelecao(); this.carregar(); this.carregarHistorico(); }
    });
  }
  carregarHistorico(page = 0) {
    const generation = ++this.historyGeneration; this.historyLoading = true;
    this.api.historico(page).pipe(takeUntilDestroyed(this.destroy)).subscribe({ next: p => { if (generation !== this.historyGeneration) return; this.historico = p; this.historyLoading = false; }, error: e => { if (generation !== this.historyGeneration) return; this.erro = erroCiclo(e); this.historyLoading = false; } });
  }
  selecionar(ciclo: ResumoCiclo, page = 0) {
    const generation = ++this.executionGeneration; ++this.detailGeneration; this.detalhe = null; this.detailLoading = false;
    this.selecionado = ciclo; this.execucoes = null; this.executionLoading = true;
    this.api.execucoes(ciclo.cicloId, page).pipe(takeUntilDestroyed(this.destroy)).subscribe({ next: p => { if (generation !== this.executionGeneration) return; this.execucoes = p; this.executionLoading = false; }, error: e => { if (generation !== this.executionGeneration) return; this.erro = erroCiclo(e); this.executionLoading = false; } });
  }
  abrir(id: number) {
    const generation = ++this.detailGeneration; this.detailLoading = true; this.detalhe = null;
    this.api.detalhe(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({ next: d => { if (generation !== this.detailGeneration) return; this.detalhe = d; this.detailLoading = false; }, error: e => { if (generation !== this.detailGeneration) return; this.erro = erroCiclo(e); this.detailLoading = false; } });
  }
  private limparSelecao() { ++this.executionGeneration; ++this.detailGeneration; this.selecionado = null; this.execucoes = null; this.detalhe = null; this.executionLoading = false; this.detailLoading = false; }
}
