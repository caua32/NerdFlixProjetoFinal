const OMDB_API_KEY =  '32d39cec'; // Mantido caso você ainda queira usar a OMDb para algo específico, mas o TMDb será a principal para busca
const TMDB_API_KEY = '17652f218b0b030da5ef760032191da1'; // <--- SUBSTITUA PELA SUA CHAVE REAL DO TMDB!
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'; // Tamanho de poster médio

// Função assíncrona para buscar e exibir a lista de filmes (sem mudanças)
async function getFilmesParaAssistir() {
    console.log('Tentando buscar filmes para assistir...');
    try {
        const response = await fetch("http://127.0.0.1:3000/assistirDepois");

        if (!response.ok) {
            throw new Error(`Erro HTTP ao buscar filmes! Status: ${response.status}`);
        }

        const filmes = await response.json();
        console.log('Lista de Filmes para Assistir (recebida do servidor):', filmes);

        const listaFilmesDiv = document.getElementById('lista-filmes');
        if (listaFilmesDiv) {
            listaFilmesDiv.innerHTML = '<h2>Sua Lista de Filmes:</h2>';
            if (filmes.length === 0) {
                listaFilmesDiv.innerHTML += '<p>Sua lista está vazia!</p>';
            } else {
                filmes.forEach(filme => {
                    listaFilmesDiv.innerHTML += `
                        <div style="border: 1px solid #ccc; padding: 10px; margin-bottom: 10px; display: flex; align-items: center; background-color: #fff; border-radius: 5px;">
                            <img src="${filme.posterUrl}" alt="${filme.titulo}" width="80" style="margin-right: 15px; border-radius: 3px;">
                            <div>
                                <h3>${filme.titulo} (${filme.ano})</h3>
                                <p>ID: ${filme.id}</p>
                                <button onclick="removerFilme('${filme.id}')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">Remover</button>
                            </div>
                        </div>
                    `;
                });
            }
        }

        return filmes;
    } catch (error) {
        console.error("Erro ao buscar filmes:", error);
            Swal.fire({
            title: "Erro",
            icon: "error",
            text: "Ocorreu um erro ao carregar a lista de filmes. Verifique se o servidor está rodando!",
            confirmButton: "OK"
    })
}}

// Função assíncrona para adicionar um filme à lista via requisição POST (sem mudanças)
async function adicionarFilme(filme) {
    console.log('Tentando adicionar filme:', filme.titulo);
    try {
        const response = await fetch("http://127.0.0.1:3000/assistirDepois", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(filme),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Erro ao adicionar filme:', data.message || 'Erro desconhecido');
            alert(data.message || 'Erro ao adicionar filme!');
            return null;
        }

        console.log('Filme adicionado com sucesso! Lista atualizada:', data);
        getFilmesParaAssistir(); // Recarrega a lista na interface para mostrar o filme adicionado.
        return data;
    } catch (error) {
        console.error("Erro ao adicionar filme: ", error);
        alert('Ocorreu um erro ao tentar adicionar o filme.');
        return null;
    }
}

// Função assíncrona para remover um filme da lista via requisição DELETE (sem mudanças)
async function removerFilme(idFilme) {
    console.log('Tentando remover filme com ID:', idFilme);
    try {
        const response = await fetch(`http://127.0.0.1:3000/assistirDepois/${idFilme}`, {
            method: "DELETE",
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Erro ao remover filme:', data.message || 'Erro desconhecido');
            alert(data.message || 'Erro ao remover filme!');
            return null;
        }

        console.log('Filme removido com sucesso!', data.message, 'Lista atualizada:', data.listaAtualizada);
        getFilmesParaAssistir(); // Recarrega a lista na interface para mostrar a remoção.
        return data;
    } catch (error) {
        console.error("Erro ao remover filme: ", error);
        alert('Ocorreu um erro ao tentar remover o filme.');
        return null;
    }
}


// --- NOVAS FUNCIONALIDADES COM TMDB API ---

// Elementos HTML para a busca
const searchInput = document.getElementById('nome-filme-input');
const searchResultsDiv = document.getElementById('search-results'); // Div para exibir as sugestões
const adicionarPeloNomeBtn = document.getElementById('adicionar-pelo-nome-btn'); // Botão de busca

// Função para buscar filmes no TMDb e exibir sugestões
async function searchMoviesAndShowSuggestions(query) {
    searchResultsDiv.innerHTML = ''; // Limpa resultados anteriores
    if (!query) {
        return;
    }

    try {
        const url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`;
        const response = await fetch(url);
        if (!response.ok) {
            // Se o erro for 401 (Unauthorized), é provavelmente a chave da API
            if (response.status === 401) {
                searchResultsDiv.innerHTML = '<p style="color: red;">Erro: Chave de API do TMDb inválida ou expirada. Verifique seu Cliente.js!</p>';
                throw new Error('Erro 401: Chave de API do TMDb inválida ou expirada.');
            }
            throw new Error(`Erro TMDb! Status: ${response.status} - ${response.statusText}`);
        }
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            // Limita a um número razoável de sugestões (ex: 5)
            data.results.slice(0, 7).forEach(movie => {
                const suggestionDiv = document.createElement('div');
                suggestionDiv.classList.add('movie-suggestion');

                const posterUrl = movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : 'https://via.placeholder.com/50x75?text=Sem+Poster';
                const releaseYear = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';

                suggestionDiv.innerHTML = `
                    <img src="${posterUrl}" alt="${movie.title} Poster" width="50" height="75" style="margin-right: 10px; border-radius: 3px;">
                    <span>${movie.title} (${releaseYear})</span>
                `;
                // Ao clicar na sugestão, chama a função para adicionar
                suggestionDiv.addEventListener('click', () => selectAndAddMovie(movie.id));
                searchResultsDiv.appendChild(suggestionDiv);
            });
        } else {
            searchResultsDiv.innerHTML = '<p>Nenhum resultado encontrado no TMDb para esta busca.</p>';
        }

    } catch (error) {
        console.error('Erro na busca TMDb:', error);
        if (!searchResultsDiv.innerHTML.includes('Chave de API do TMDb inválida')) { // Evita duplicar a mensagem de erro da chave
             searchResultsDiv.innerHTML = `<p style="color: red;">Erro na busca: ${error.message}</p>`;
        }
    }
}

// Função para obter detalhes do filme do TMDb (incluindo imdb_id) e adicionar à sua lista
async function selectAndAddMovie(tmdbMovieId) {
    try {
        // 1. Obter detalhes completos do filme do TMDb, incluindo imdb_id
        // 'append_to_response=external_ids' é crucial para obter o 'imdb_id'
        const url = `${TMDB_BASE_URL}/movie/${tmdbMovieId}?api_key=${TMDB_API_KEY}&language=pt-BR&append_to_response=external_ids`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Erro ao buscar detalhes do filme no TMDb! Status: ${response.status}`);
        }
        const tmdbData = await response.json();

        // Verificar se tem IMDb ID
        if (!tmdbData.imdb_id || tmdbData.imdb_id === "N/A") { // Alguns filmes podem não ter IMDb ID
            alert('Não foi possível encontrar o ID do IMDb para este filme. Ele não pode ser adicionado à sua lista.');
            console.warn('Filme do TMDb sem IMDb ID:', tmdbData);
            return;
        }

        const filmeFormatado = {
            id: tmdbData.imdb_id, // Usamos o ID do IMDb como nosso ID universal
            titulo: tmdbData.title,
            ano: tmdbData.release_date ? parseInt(tmdbData.release_date.substring(0, 4)) : null, // Ano de lançamento
            posterUrl: tmdbData.poster_path ? `${TMDB_IMAGE_BASE_URL}${tmdbData.poster_path}` : 'https://via.placeholder.com/150x220?text=No+Poster'
        };

        // 2. Agora, adicione este filme formatado à sua própria API (backend Node.js)
        await adicionarFilme(filmeFormatado);

        // Limpar a busca e as sugestões após adicionar
        searchInput.value = '';
        searchResultsDiv.innerHTML = '';

    } catch (error) {
        console.error("Erro ao selecionar e adicionar filme:", error);
        alert('Ocorreu um erro ao tentar adicionar o filme selecionado. Verifique o console para mais detalhes.');
    }
}


// Ocorre quando o conteúdo HTML da página é totalmente carregado.
document.addEventListener('DOMContentLoaded', () => {
    getFilmesParaAssistir(); // Carrega a lista de filmes quando a página abre.

    // Configura a funcionalidade de busca e sugestão
    let debounceTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            searchMoviesAndShowSuggestions(searchInput.value.trim());
        }, 300); // Pequeno atraso (debounce) para evitar muitas requisições
    });

    // Quando o botão "Buscar Filme" é clicado, dispara a busca (útil para mobile ou se o usuário não usar Enter)
    if (adicionarPeloNomeBtn) {
        adicionarPeloNomeBtn.addEventListener('click', () => {
            searchMoviesAndShowSuggestions(searchInput.value.trim());
        });
    }

    // Permite adicionar filme pressionando Enter no campo de input
    if (searchInput) {
        searchInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault(); // Evita que a página seja recarregada
                searchMoviesAndShowSuggestions(searchInput.value.trim()); // Dispara a busca
            }
        });
    }

    // Opcional: Esconder sugestões quando o input perde o foco, a menos que esteja clicando em uma sugestão
    searchInput.addEventListener('blur', () => {
        setTimeout(() => { // Pequeno atraso para permitir clique nas sugestões antes de sumirem
            searchResultsDiv.innerHTML = '';
        }, 200);
    });

    // Remova ou comente os botões de exemplo fixos se não forem mais usados no HTML
    // const adicionarBtn1 = document.getElementById('adicionar-exemplo-btn-1');
    // if (adicionarBtn1) adicionarBtn1.removeEventListener('click', /* ... */);
});