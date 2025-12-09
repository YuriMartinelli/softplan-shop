# Softplan Shop

Sistema de gerenciamento de produtos desenvolvido com Angular 21, utilizando arquitetura moderna e melhores práticas de desenvolvimento frontend.

## 📑 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Arquitetura e Decisões Técnicas](#arquitetura-e-decisões-técnicas)
- [Trade-offs e Priorização](#trade-offs-e-priorização)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Como Executar o Projeto](#como-executar-o-projeto)
- [Testes Automatizados](#testes-automatizados)
- [Comandos Disponíveis](#comandos-disponíveis)

## 🎯 Sobre o Projeto

Softplan Shop é uma aplicação web moderna para gerenciamento de produtos, implementada com Angular 21. O sistema permite criar, visualizar, editar e excluir produtos, consumindo dados da API pública [Fake Store API](https://fakestoreapi.com/).

### Funcionalidades Principais

- ✅ Listagem de produtos com informações detalhadas
- ✅ Criação de novos produtos
- ✅ Edição de produtos existentes
- ✅ Exclusão de produtos com confirmação
- ✅ Gerenciamento de estado reativo com NgRx
- ✅ Interface responsiva com Tailwind CSS
- ✅ Validação de formulários
- ✅ Tratamento de erros

## 🏗️ Arquitetura e Decisões Técnicas

### 1. **Arquitetura Feature-Based**

A aplicação utiliza uma estrutura modular baseada em features, organizando o código por funcionalidades de negócio ao invés de tipos técnicos:

```
src/app/
├── features/          # Funcionalidades de negócio
│   └── products/      # Feature de produtos
│       ├── components/    # Componentes UI
│       ├── data-access/   # Serviços e estado
│       └── models/        # Modelos de dados
└── shared/            # Recursos compartilhados
    ├── components/    # Componentes reutilizáveis
    └── services/      # Serviços globais
```

**Justificativa**: Esta abordagem promove alta coesão e baixo acoplamento, facilitando a manutenção, escalabilidade e reutilização de código. Cada feature é autocontida e pode ser desenvolvida independentemente.

### 2. **Gerenciamento de Estado com NgRx**

Implementação completa do padrão Redux através do NgRx Store:

- **Store**: Estado centralizado e imutável
- **Actions**: Eventos tipados que descrevem mudanças
- **Reducers**: Funções puras que atualizam o estado
- **Effects**: Gerenciamento de operações assíncronas
- **Selectors**: Acesso otimizado ao estado

**Justificativa**: 
- Previsibilidade do fluxo de dados (unidirecional)
- Histórico completo de mudanças (útil para debugging)
- Melhor testabilidade através de funções puras
- Gerenciamento eficiente de operações assíncronas com tratamento de erros centralizado
- Facilita a implementação de funcionalidades complexas (undo/redo, time-travel debugging)

**Trade-off**: Maior complexidade inicial e boilerplate, porém com ganhos significativos em aplicações de médio/grande porte.

### 3. **Standalone Components**

Uso de componentes standalone (novidade do Angular 14+):

```typescript
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  // ...
})
```

**Justificativa**:
- Elimina a necessidade de NgModules
- Melhor tree-shaking e otimização de bundle
- Código mais simples e direto
- Alinhado com a direção futura do Angular

### 4. **Signals para Reatividade**

Utilização de signals do Angular junto com `selectSignal` do NgRx:

```typescript
products = this.store.selectSignal(selectItems);
isLoading = this.store.selectSignal(selectLoading);
```

**Justificativa**:
- Performance superior ao RxJS Observables para leitura de estado
- Integração nativa com change detection do Angular
- Código mais limpo e legível
- Redução de subscriptions manuais

### 5. **OnPush Change Detection**

Todos os componentes utilizam `ChangeDetectionStrategy.OnPush`:

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
```

**Justificativa**:
- Performance significativamente melhor
- Menos ciclos de change detection
- Força práticas de imutabilidade
- Demonstra conhecimento avançado do framework

### 6. **Lazy Loading de Rotas**

Carregamento sob demanda de componentes:

```typescript
{
  path: 'products',
  loadComponent: () => import('./features/products/components/product-list/product-list.component')
    .then(m => m.ProductListComponent)
}
```

**Justificativa**:
- Redução do bundle inicial
- Melhor performance de carregamento
- Otimização de recursos

### 7. **Reactive Forms**

Uso de Reactive Forms com `NonNullableFormBuilder`:

```typescript
form = this.fb.group({
  title: this.fb.control<string>('', { validators: [Validators.required] }),
  price: this.fb.control<number>(0, { validators: [Validators.required, Validators.min(0.01)] }),
  // ...
});
```

**Justificativa**:
- Type-safety completa
- Validação robusta e testável
- Melhor controle do estado do formulário
- Facilita testes unitários

### 8. **Dependency Injection Moderna**

Uso de `inject()` function ao invés de constructor injection:

```typescript
private readonly store = inject(Store);
private readonly router = inject(Router);
```

**Justificativa**:
- Código mais conciso
- Melhor suporte a composition
- Alinhado com as práticas modernas do Angular

### 9. **Gestão de Memória**

Uso de `takeUntilDestroyed` para prevenir memory leaks:

```typescript
private readonly destroyRef = inject(DestroyRef);

this.dialogService.confirm('...')
  .pipe(takeUntilDestroyed(this.destroyRef))
  .subscribe(...);
```

**Justificativa**:
- Previne memory leaks automaticamente
- Código mais limpo que ngOnDestroy
- Melhor performance da aplicação

## ⚖️ Trade-offs e Priorização

### Decisões de Arquitetura

#### 1. **NgRx vs Serviços com BehaviorSubject**

**Escolha**: NgRx Store

**Prós**:
- ✅ Fluxo de dados unidirecional e previsível
- ✅ DevTools poderosas para debugging
- ✅ Melhor testabilidade
- ✅ Padrão escalável para aplicações complexas

**Contras**:
- ❌ Maior curva de aprendizado
- ❌ Mais boilerplate inicial
- ❌ Pode ser over-engineering para apps muito simples

**Justificativa**: Para um sistema de produtos que pode crescer com novas features (carrinho, checkout, autenticação), NgRx oferece uma base sólida e escalável.

#### 2. **Tailwind CSS vs Angular Material**

**Escolha**: Tailwind CSS

**Prós**:
- ✅ Customização total do design
- ✅ Bundle menor (apenas classes utilizadas)
- ✅ Velocidade de desenvolvimento
- ✅ Não impõe design opinions

**Contras**:
- ❌ Necessita construir componentes do zero
- ❌ HTML pode ficar verboso com muitas classes

**Justificativa**: Priorização de flexibilidade e controle total sobre o design, permitindo criar uma identidade visual única.

#### 3. **Jest vs Karma/Jasmine**

**Escolha**: Jest

**Prós**:
- ✅ Mais rápido que Karma
- ✅ Melhor experiência de desenvolvimento
- ✅ Watch mode eficiente
- ✅ Snapshot testing built-in
- ✅ Comunidade mais ativa

**Contras**:
- ❌ Requer configuração adicional no Angular
- ❌ Alguns recursos específicos do Angular podem ter quirks

**Justificativa**: Performance e developer experience superiores compensam a configuração adicional.

#### 4. **API Externa (Fake Store) vs Backend Próprio**

**Escolha**: API externa como demonstração

**Prós**:
- ✅ Setup rápido
- ✅ Foco na implementação frontend
- ✅ Demonstra integração com APIs REST

**Contras**:
- ❌ Limitações da API (retorna IDs fixos)
- ❌ Não persiste dados realmente

**Justificativa**: Para um projeto de demonstração focado em habilidades frontend, uma API mock é suficiente e permite foco nas melhores práticas do Angular.

### Priorização de Funcionalidades

1. **Alta Prioridade** (Implementado):
   - CRUD completo de produtos
   - Gerenciamento de estado robusto
   - Testes unitários abrangentes
   - Interface responsiva

2. **Média Prioridade** (Futuro):
   - Paginação e filtros avançados
   - Upload de imagens
   - Cache de requisições
   - Internacionalização (i18n)

3. **Baixa Prioridade** (Backlog):
   - Testes E2E
   - PWA capabilities
   - Server-Side Rendering (SSR)
   - Analytics

## 📁 Estrutura do Projeto

```
softplan-shop/
├── src/
│   ├── app/
│   │   ├── features/
│   │   │   └── products/
│   │   │       ├── components/
│   │   │       │   ├── product-list/          # Listagem de produtos
│   │   │       │   └── product-form/          # Formulário criar/editar
│   │   │       ├── data-access/
│   │   │       │   ├── products.service.ts    # HTTP Service
│   │   │       │   └── state/
│   │   │       │       ├── product.actions.ts # NgRx Actions
│   │   │       │       ├── product.reducer.ts # NgRx Reducer
│   │   │       │       └── product.effects.ts # NgRx Effects
│   │   │       └── models/
│   │   │           └── product.model.ts       # Interfaces
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   └── confirmation-dialog/       # Dialog reutilizável
│   │   │   └── services/
│   │   │       └── confirmation-dialog.service.ts
│   │   ├── app.config.ts                      # Configuração global
│   │   ├── app.routes.ts                      # Rotas da aplicação
│   │   └── app.ts                             # Componente raiz
│   ├── styles.scss                            # Estilos globais
│   └── index.html
├── angular.json                                # Config Angular CLI
├── jest.config.js                             # Config Jest
├── tailwind.config.js                         # Config Tailwind
├── tsconfig.json                              # Config TypeScript
└── package.json                               # Dependências
```

## 🛠️ Tecnologias Utilizadas

### Core
- **Angular 21** - Framework principal
- **TypeScript 5.9** - Linguagem
- **RxJS 7.8** - Programação reativa

### Estado e Dados
- **NgRx Store 20.1** - Gerenciamento de estado
- **NgRx Effects 20.1** - Side effects
- **NgRx Store DevTools 20.1** - Debugging

### UI e Estilos
- **Tailwind CSS 3.4** - Framework CSS utility-first
- **SCSS** - Pré-processador CSS

### Qualidade de Código
- **Jest 30.2** - Framework de testes
- **jest-preset-angular 16.0** - Preset Angular para Jest
- **ESLint 9.39** - Linting
- **Angular ESLint 21.0** - Regras específicas do Angular
- **TypeScript ESLint 8.46** - Regras TypeScript

### Build e Desenvolvimento
- **Angular CLI 21.0** - Ferramenta de desenvolvimento
- **Vite** - Build tool (através do Angular Builder)

## 🚀 Como Executar o Projeto

### Pré-requisitos

- Node.js 18+ 
- npm 11.6.2+ (ou yarn/pnpm)
- Git

### Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/YuriMartinelli/softplan-shop.git
cd softplan-shop
```

2. **Instale as dependências**
```bash
npm install
```

### Executando em Desenvolvimento

```bash
npm start
# ou
npm run start
```

A aplicação estará disponível em `http://localhost:4200/`

O servidor de desenvolvimento possui hot-reload automático, recarregando a aplicação sempre que arquivos forem modificados.

### Build para Produção

```bash
npm run build
```

Os artefatos otimizados serão gerados no diretório `dist/`. O build de produção:
- Minifica o código
- Faz tree-shaking
- Otimiza assets
- Aplica hashing nos arquivos para cache
- Gera source maps

### Visualizar Build de Produção

```bash
# Após fazer o build
npx http-server dist/softplan-shop/browser -p 8080
```

## 🧪 Testes Automatizados

O projeto possui cobertura abrangente de testes unitários utilizando **Jest** e **jest-preset-angular**.

### Estrutura de Testes

Todos os arquivos de teste seguem o padrão `*.spec.ts` e estão localizados ao lado dos arquivos que testam, seguindo as convenções do Angular.

**Cobertura Atual**: 61 testes implementados

#### Testes por Módulo:

1. **Product Reducer** (7 testes)
   - Preservação de instâncias durante reload
   - Merge de produtos locais e backend
   - Tratamento de estados de loading e erro

2. **Product Effects** (7 testes)
   - Operações CRUD assíncronas
   - Tratamento de erros de rede
   - Atualizações parciais

3. **Product List Component** (5 testes)
   - Renderização e lifecycle
   - Diálogos de confirmação
   - Dispatch de actions

4. **Product Form Component** (6 testes)
   - Modos de criação e edição
   - Validação de formulários
   - Navegação após sucesso/falha

5. **Confirmation Dialog Service** (10 testes)
   - Fluxo de confirmação/cancelamento
   - Múltiplos diálogos sequenciais
   - Isolamento de respostas

### Executando os Testes

#### Executar todos os testes
```bash
npm test
# ou
npm run test
```

#### Executar em modo watch (reexecuta ao modificar arquivos)
```bash
npm run test:watch
```

#### Executar com cobertura
```bash
npm test -- --coverage
```

#### Executar testes específicos
```bash
npm test -- product.reducer.spec
```

### Estratégia de Testes

#### 1. **Testes de Reducer (Pure Functions)**
- Verificam transformações de estado
- Testam imutabilidade
- Validam lógica de merge de dados

```typescript
it('should preserve existing items during reload', () => {
  const action = productApi.loadProductsSuccess({ products });
  const newState = productFeature.reducer(initialState, action);
  expect(newState.items[0]).toBe(existingProduct1); // Same reference
});
```

#### 2. **Testes de Effects (Async Operations)**
- Mockam HttpClient
- Testam fluxos de sucesso e erro
- Verificam actions disparadas

```typescript
it('should return createProductSuccess action on successful creation', (done) => {
  actions$ = of(productApi.createProduct({ product }));
  effects.createProduct$.subscribe(result => {
    expect(result).toEqual(productApi.createProductSuccess({ product }));
    done();
  });
});
```

#### 3. **Testes de Components**
- Testam interações do usuário
- Verificam integração com Store
- Validam navegação e lifecycle

```typescript
it('should dispatch deleteProduct when user confirms', () => {
  spyOn(store, 'dispatch');
  component.onDelete(1);
  expect(store.dispatch).toHaveBeenCalledWith(
    ProductActions.productApi.deleteProduct({ id: 1 })
  );
});
```

#### 4. **Testes de Services**
- Testam lógica de negócio
- Verificam observables
- Validam sequências de eventos

### Princípios de Testing

- **Arrange-Act-Assert**: Estrutura clara em todos os testes
- **Isolamento**: Cada teste é independente
- **Clareza**: Nomes descritivos e testes focados
- **Cobertura**: Casos de sucesso, erro e edge cases
- **Mocks**: Isolamento de dependências externas

## 📋 Comandos Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm start` | Inicia o servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm test` | Executa todos os testes |
| `npm run test:watch` | Testes em modo watch |
| `npm run lint` | Executa o linter (ESLint) |
| `npm run watch` | Build contínuo em desenvolvimento |

## 🔐 Boas Práticas Implementadas

1. **Type Safety**: TypeScript strict mode habilitado
2. **Linting**: ESLint configurado com regras do Angular
3. **Change Detection**: OnPush em todos os componentes
4. **Memory Management**: takeUntilDestroyed para prevenir leaks
5. **Immutability**: Estado imutável com NgRx
6. **Code Splitting**: Lazy loading de rotas
7. **Accessibility**: Seguindo princípios de acessibilidade
8. **Responsive Design**: Interface adaptável
9. **Error Handling**: Tratamento centralizado de erros
10. **Testing**: Cobertura abrangente de testes unitários

## 📝 Próximos Passos e Melhorias

### Curto Prazo
- [ ] Adicionar loading skeletons
- [ ] Implementar notificações de sucesso/erro (toast)
- [ ] Adicionar paginação na listagem
- [ ] Implementar filtros e busca

### Médio Prazo
- [ ] Testes E2E com Playwright ou Cypress
- [ ] Implementar cache de requisições
- [ ] Adicionar animações e transições
- [ ] Internacionalização (pt-BR/en-US)

### Longo Prazo
- [ ] PWA capabilities (offline-first)
- [ ] Server-Side Rendering (Angular Universal)
- [ ] Micro-frontends architecture
- [ ] CI/CD pipeline completo

## 👨‍💻 Autor

Desenvolvido como projeto demonstrativo de habilidades em Angular e boas práticas de desenvolvimento frontend.

## 📄 Licença

Este projeto é de código aberto para fins educacionais.

---

**Nota**: Este projeto utiliza a [Fake Store API](https://fakestoreapi.com/) para demonstração. Em produção, seria necessário implementar um backend próprio com persistência de dados real.
