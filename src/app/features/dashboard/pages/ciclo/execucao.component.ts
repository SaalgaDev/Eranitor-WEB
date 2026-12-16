import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExecucaoAtual, DetalheExecucao } from './ciclo.models';
@Component({ selector: 'app-ciclo-execucao', standalone: true, imports: [CommonModule], template: `
<section class="panel" aria-label="Snapshot da execução">
  <h2>Execução {{ execucao.numero }} · {{ status }}</h2>
  <p>Composição preservada · {{ execucao.disponibilidadeHoras }} sessões de 60 minutos</p>
  <p role="status">{{ concluidas }} de {{ execucao.sessoes.length }} sessões concluídas</p>
  <progress [value]="concluidas" [max]="execucao.sessoes.length" aria-label="Progresso das sessões"></progress>
  <h3>Distribuição da execução</h3>
  <ul>@for (m of execucao.materias; track m.ordem) {
    <li>{{ m.nome }}{{ m.materiaId === null ? ' (matéria removida)' : '' }} — {{ m.sessoesPlanejadas }} {{ m.sessoesPlanejadas === 1 ? 'sessão' : 'sessões' }} · referência {{ m.metaSessoes | number:'1.2-6' }}</li>
  }</ul>
  <h3>Sessões</h3>
  <ol>@for (s of execucao.sessoes; track s.sessaoId) {
    <li><span>Sessão {{ s.ordem + 1 }} · {{ s.nomeMateria }} · {{ s.duracaoMinutos }} min · {{ s.concluida ? 'Concluída' : 'Pendente' }}</span>
    @if (s.concluidaEm) { <time [attr.datetime]="s.concluidaEm">{{ s.concluidaEm | date:'dd/MM/yyyy HH:mm' }}</time> }
    @if (editavel && !s.concluida) { <button class="btn btn--primary" type="button" [disabled]="busy" (click)="concluir.emit(s.sessaoId)" [attr.aria-label]="'Concluir sessão ' + (s.ordem + 1) + ' de ' + s.nomeMateria">Concluir</button> }
    </li>
  }</ol>
</section>`, styles: [`:host{display:block} progress{width:100%;accent-color:var(--btn-blue)} li{padding:var(--space-3);display:flex;gap:var(--space-3);flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--border-soft)} ul,ol{padding-left:var(--space-5)} time{font-size:var(--fs-300)}`] })
export class ExecucaoComponent {
  @Input({ required: true }) execucao!: ExecucaoAtual | DetalheExecucao;
  @Input() editavel = false;
  @Input() busy = false;
  @Output() concluir = new EventEmitter<number>();
  get concluidas() { return this.execucao.sessoes.filter(s => s.concluida).length; }
  get status() { return ({ EM_ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída', INTERROMPIDA: 'Interrompida' } as Record<string,string>)[this.execucao.status] ?? this.execucao.status; }
}
