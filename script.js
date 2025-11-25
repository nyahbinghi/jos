// script.js - Versão simplificada e corrigida

let produtos = [];
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
let senhaAdminTemporaria = '';
let termoBusca = '';

// Inicialização quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando Sebo do Jojo...');
    
    // Carregar produtos
    carregarProdutosServidor();
    
    // Configurar eventos
    configurarEventos();
    
    // Atualizar contador do carrinho
    atualizarContadorCarrinho();
});

// Configurar todos os eventos
function configurarEventos() {
    // Admin
    document.getElementById('desktopAdmin')?.addEventListener('click', abrirModalSenha);
    document.getElementById('mobileAdminBtn')?.addEventListener('click', abrirModalSenha);
    document.getElementById('fechar-senha')?.addEventListener('click', fecharModalSenha);
    document.getElementById('confirmar-senha')?.addEventListener('click', verificarSenha);
    document.getElementById('fechar-admin')?.addEventListener('click', fecharAdmin);
    
    // Carrinho
    document.getElementById('abrir-carrinho-desktop')?.addEventListener('click', abrirCarrinho);
    document.getElementById('abrir-carrinho-mobile')?.addEventListener('click', abrirCarrinho);
    document.getElementById('fechar-carrinho')?.addEventListener('click', fecharCarrinho);
    document.getElementById('continuar-comprando')?.addEventListener('click', fecharCarrinho);
    document.getElementById('finalizar-whatsapp')?.addEventListener('click', finalizarWhatsApp);
    
    // Menu Mobile
    document.getElementById('mobileMenuBtn')?.addEventListener('click', abrirMenuMobile);
    document.getElementById('close-mobile-menu')?.addEventListener('click', fecharMenuMobile);
    
    // Busca
    document.getElementById('desktopSearchBtn')?.addEventListener('click', executarBusca);
    document.getElementById('mobileSearchBtn')?.addEventListener('click', executarBusca);
    document.getElementById('desktopSearchInput')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') executarBusca();
    });
    document.getElementById('mobileSearchInput')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') executarBusca();
    });
    
    // Formulário admin
    document.getElementById('form-produto')?.addEventListener('submit', adicionarProduto);
    document.getElementById('produto-imagem')?.addEventListener('change', previewImagem);
    
    // Filtros
    configurarFiltros();
    
    // Fechar modais ao clicar fora
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-overlay')) {
            fecharTodosModais();
        }
    });
    
    // Enter na senha
    document.getElementById('input-senha')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') verificarSenha();
    });
}

// Funções do Admin
function abrirModalSenha() {
    document.getElementById('modal-senha').style.display = 'flex';
    document.getElementById('input-senha').focus();
}

function fecharModalSenha() {
    document.getElementById('modal-senha').style.display = 'none';
    document.getElementById('input-senha').value = '';
    document.getElementById('senha-erro').textContent = '';
}

function verificarSenha() {
    const senha = document.getElementById('input-senha').value;
    const senhaErro = document.getElementById('senha-erro');
    
    if (senha === 'sebo123') {
        senhaAdminTemporaria = senha;
        document.getElementById('modal-senha').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'flex';
        senhaErro.textContent = '';
        mostrarNotificacao('Acesso administrativo concedido!', true);
    } else {
        senhaErro.textContent = 'Senha incorreta!';
    }
}

function fecharAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
    senhaAdminTemporaria = '';
}

// Funções do Carrinho
function abrirCarrinho() {
    document.getElementById('modal-carrinho').style.display = 'flex';
    atualizarCarrinho();
}

function fecharCarrinho() {
    document.getElementById('modal-carrinho').style.display = 'none';
}

// Funções do Menu Mobile
function abrirMenuMobile() {
    document.getElementById('mobileNav').classList.add('active');
}

function fecharMenuMobile() {
    document.getElementById('mobileNav').classList.remove('active');
}

function fecharTodosModais() {
    document.getElementById('modal-carrinho').style.display = 'none';
    document.getElementById('modal-senha').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('mobileNav').classList.remove('active');
}

// Busca
function executarBusca() {
    const inputDesktop = document.getElementById('desktopSearchInput');
    const inputMobile = document.getElementById('mobileSearchInput');
    
    termoBusca = (inputDesktop?.value || inputMobile?.value || '').trim();
    
    const categoriaAtiva = document.querySelector('.categoria-btn.active')?.getAttribute('data-categoria') || 'todos';
    renderizarProdutos(categoriaAtiva);
}

// Carregar produtos
async function carregarProdutosServidor() {
    try {
        const response = await fetch('save.php?t=' + Date.now());
        const data = await response.json();
        
        if (Array.isArray(data)) {
            produtos = data;
            renderizarProdutos();
            renderizarProdutosAdmin();
            mostrarNotificacao('Catálogo carregado com sucesso!', true);
        } else {
            throw new Error('Formato de dados inválido');
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        produtos = [];
        renderizarProdutos();
        renderizarProdutosAdmin();
        mostrarNotificacao('Erro ao carregar produtos', false);
    }
}

// Renderizar produtos na loja
function renderizarProdutos(categoria = 'todos') {
    const grid = document.getElementById('produtos-grid');
    if (!grid) return;
    
    let produtosFiltrados = produtos.filter(produto => {
        if (categoria === 'todos') return true;
        if (categoria === 'lancamentos') return produto.lancamento;
        if (categoria === '+18') return produto.categoria === '+18';
        if (categoria === 'reliquias') return true;
        return produto.categoria === categoria;
    });
    
    // Aplicar busca
    if (termoBusca) {
        const termo = termoBusca.toLowerCase();
        produtosFiltrados = produtosFiltrados.filter(produto =>
            produto.titulo.toLowerCase().includes(termo) ||
            produto.autor.toLowerCase().includes(termo)
        );
    }
    
    // Atualizar status
    atualizarInfoBusca(produtosFiltrados.length, categoria);
    
    // Renderizar produtos
    if (produtosFiltrados.length === 0) {
        grid.innerHTML = '<p class="sem-produtos">Nenhum produto encontrado.</p>';
        return;
    }
    
    grid.innerHTML = produtosFiltrados.map(produto => `
        <div class="produto-card" data-categoria="${produto.categoria}">
            ${produto.lancamento ? '<span class="produto-badge">Lançamento</span>' : ''}
            <div class="produto-imagem">
                <img src="${produto.imagem}" alt="${produto.titulo}" onerror="this.src='https://via.placeholder.com/300x400/2C3E50/FFFFFF?text=Imagem+Não+Encontrada'">
            </div>
            <div class="produto-info">
                <h3 class="produto-titulo">${produto.titulo}</h3>
                <p class="produto-autor">${produto.autor}</p>
                <span class="produto-categoria">${produto.categoria}${produto.lancamento ? ' • Lançamento' : ''}</span>
                <div class="produto-precos">
                    <span class="preco-original">${formatarPreco(produto.precoOriginal)}</span>
                    <span class="preco-promocional">${formatarPreco(produto.precoPromocional)}</span>
                </div>
                <button class="btn-adicionar" onclick="adicionarAoCarrinho(${produto.id})">
                    <i class="fas fa-cart-plus"></i> Adicionar
                </button>
            </div>
        </div>
    `).join('');
}

// Renderizar produtos no admin
function renderizarProdutosAdmin() {
    const lista = document.getElementById('admin-produtos-lista');
    if (!lista) return;
    
    if (produtos.length === 0) {
        lista.innerHTML = '<p style="text-align: center; padding: 2rem; color: #666;">Nenhum produto cadastrado.</p>';
        return;
    }
    
    lista.innerHTML = produtos.map(produto => `
        <div class="produto-admin-item">
            <div class="produto-admin-info">
                <h4>${produto.titulo}</h4>
                <p>${produto.autor} - ${produto.categoria} ${produto.lancamento ? '(Lançamento)' : ''}</p>
                <p>${formatarPreco(produto.precoPromocional)}</p>
            </div>
            <button class="btn-remover-admin" onclick="removerProduto(${produto.id})">Remover</button>
        </div>
    `).join('');
}

// Adicionar produto via admin
async function adicionarProduto(e) {
    e.preventDefault();
    
    if (!senhaAdminTemporaria) {
        mostrarNotificacao('Acesso administrativo necessário', false);
        return;
    }
    
    const formData = new FormData();
    formData.append('action', 'add');
    formData.append('titulo', document.getElementById('produto-titulo').value);
    formData.append('autor', document.getElementById('produto-autor').value);
    formData.append('categoria', document.getElementById('produto-categoria').value);
    formData.append('precoOriginal', document.getElementById('produto-preco-original').value);
    formData.append('precoPromocional', document.getElementById('produto-preco-promocional').value);
    formData.append('lancamento', document.getElementById('produto-lancamento').checked ? '1' : '0');
    formData.append('senha', senhaAdminTemporaria);
    
    const imagem = document.getElementById('produto-imagem').files[0];
    if (imagem) {
        formData.append('imagem', imagem);
    }
    
    try {
        const response = await fetch('save.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacao('Produto adicionado com sucesso!', true);
            document.getElementById('form-produto').reset();
            document.getElementById('preview-img').style.display = 'none';
            document.getElementById('preview-text').style.display = 'block';
            await carregarProdutosServidor();
        } else {
            mostrarNotificacao('Erro: ' + (result.error || 'Erro desconhecido'), false);
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarNotificacao('Erro ao adicionar produto', false);
    }
}

// Remover produto
async function removerProduto(id) {
    if (!senhaAdminTemporaria) {
        mostrarNotificacao('Acesso administrativo necessário', false);
        return;
    }
    
    if (!confirm('Tem certeza que deseja remover este produto?')) return;
    
    const formData = new FormData();
    formData.append('action', 'delete');
    formData.append('id', id);
    formData.append('senha', senhaAdminTemporaria);
    
    try {
        const response = await fetch('save.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarNotificacao('Produto removido com sucesso!', true);
            await carregarProdutosServidor();
        } else {
            mostrarNotificacao('Erro: ' + (result.error || 'Erro desconhecido'), false);
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarNotificacao('Erro ao remover produto', false);
    }
}

// Funções do Carrinho
function adicionarAoCarrinho(id) {
    const produto = produtos.find(p => p.id === id);
    if (!produto) return;
    
    const itemExistente = carrinho.find(item => item.id === id);
    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            titulo: produto.titulo,
            autor: produto.autor,
            preco: produto.precoPromocional,
            imagem: produto.imagem,
            quantidade: 1
        });
    }
    
    salvarCarrinho();
    atualizarContadorCarrinho();
    mostrarNotificacao(`${produto.titulo} adicionado ao carrinho!`, true);
}

function atualizarCarrinho() {
    const itensDiv = document.getElementById('itens-carrinho');
    const totalSpan = document.getElementById('total-carrinho');
    
    if (carrinho.length === 0) {
        itensDiv.innerHTML = '<div class="carrinho-vazio"><i class="fas fa-shopping-cart"></i><p>Seu carrinho está vazio</p></div>';
        totalSpan.textContent = formatarPreco(0);
        return;
    }
    
    let total = 0;
    itensDiv.innerHTML = carrinho.map(item => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        return `
            <div class="item-carrinho">
                <div class="info-item">
                    <img src="${item.imagem}" alt="${item.titulo}" class="imagem-item">
                    <div class="detalhes-item">
                        <h4>${item.titulo}</h4>
                        <p>${item.autor}</p>
                        <p>${formatarPreco(item.preco)}</p>
                    </div>
                </div>
                <div class="controles-item">
                    <button class="quantidade-btn" onclick="alterarQuantidade(${item.id}, -1)">-</button>
                    <span class="quantidade">${item.quantidade}</span>
                    <button class="quantidade-btn" onclick="alterarQuantidade(${item.id}, 1)">+</button>
                    <button class="remover-item" onclick="removerDoCarrinho(${item.id})">Remover</button>
                </div>
                <div class="preco-item">${formatarPreco(subtotal)}</div>
            </div>
        `;
    }).join('');
    
    totalSpan.textContent = formatarPreco(total);
}

function alterarQuantidade(id, mudanca) {
    const item = carrinho.find(item => item.id === id);
    if (!item) return;
    
    item.quantidade += mudanca;
    
    if (item.quantidade <= 0) {
        carrinho = carrinho.filter(item => item.id !== id);
    }
    
    salvarCarrinho();
    atualizarCarrinho();
    atualizarContadorCarrinho();
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    salvarCarrinho();
    atualizarCarrinho();
    atualizarContadorCarrinho();
}

function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function atualizarContadorCarrinho() {
    const total = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
    document.querySelectorAll('.cart-count').forEach(span => {
        span.textContent = total;
    });
}

// Finalizar pedido
function finalizarWhatsApp() {
    if (carrinho.length === 0) {
        mostrarNotificacao('Seu carrinho está vazio!', false);
        return;
    }
    
    let mensagem = 'Olá! Gostaria de fazer o seguinte pedido:%0A%0A';
    let total = 0;
    
    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        mensagem += `• ${item.quantidade}x ${item.titulo} - ${formatarPreco(subtotal)}%0A`;
    });
    
    mensagem += `%0ATotal: ${formatarPreco(total)}%0A%0A`;
    mensagem += 'Nome: %0A';
    mensagem += 'Endereço: %0A';
    mensagem += 'Telefone: %0A%0A';
    mensagem += 'Por favor, confirme meu pedido.';
    
    const numeroWhatsApp = '5519987654321'; // ALTERE PARA SEU NÚMERO
    window.open(`https://wa.me/${numeroWhatsApp}?text=${mensagem}`, '_blank');
}

// Utilitários
function formatarPreco(preco) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(preco);
}

function mostrarNotificacao(mensagem, sucesso = true) {
    // Implementação simples de notificação
    alert(mensagem);
}

function atualizarInfoBusca(numeroResultados, categoria) {
    const status = document.getElementById('search-status');
    if (!status) return;
    
    let texto = `${numeroResultados} produtos`;
    if (categoria !== 'todos') {
        texto += ` em ${categoria}`;
    }
    if (termoBusca) {
        texto += ` para "${termoBusca}"`;
    }
    
    status.innerHTML = `<i class="fas fa-box"></i> ${texto}`;
}

function previewImagem(event) {
    const file = event.target.files[0];
    const previewImg = document.getElementById('preview-img');
    const previewText = document.getElementById('preview-text');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            previewImg.style.display = 'block';
            previewText.style.display = 'none';
        };
        reader.readAsDataURL(file);
    } else {
        previewImg.style.display = 'none';
        previewText.style.display = 'block';
    }
}

function configurarFiltros() {
    // Categorias
    document.querySelectorAll('.categoria-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.categoria-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderizarProdutos(this.getAttribute('data-categoria'));
        });
    });
    
    // Links do menu mobile
    document.querySelectorAll('.mobile-nav-links .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const categoria = this.getAttribute('data-categoria');
            document.querySelectorAll('.categoria-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-categoria') === categoria);
            });
            renderizarProdutos(categoria);
            fecharMenuMobile();
        });
    });
    
    // Links do footer
    document.querySelectorAll('.footer-links a[data-categoria]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const categoria = this.getAttribute('data-categoria');
            document.querySelectorAll('.categoria-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-categoria') === categoria);
            });
            renderizarProdutos(categoria);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    
    // Hero button
    document.querySelector('.hero-btn')?.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelector('.categoria-btn[data-categoria="todos"]').click();
        window.scrollTo({ top: document.querySelector('.categorias').offsetTop - 100, behavior: 'smooth' });
    });
}

console.log('Script do Sebo do Jojo carregado!');