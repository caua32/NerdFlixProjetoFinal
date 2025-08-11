const OMDB_API_KEY = '32d39cec'; 
const TMDB_API_KEY = '17652f218b0b030da5ef760032191da1'; 
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const express = require('express'); // Importa o Express
const cors = require('cors');       // Importa o CORS
const app = express();              // Inicializa o seu aplicativo Express na variável 'app'
const port = 3000;                  // Define a porta (pode ser qualquer número disponível, 3000 é comum)


// Middleware para habilitar o CORS.
// Permite que requisições de outras origens (como seu frontend no navegador) acessem esta API.
app.use(cors());

// Middleware para analisar corpos de requisição JSON.
// Isso é crucial para que o Express entenda os dados JSON enviados pelo frontend.
app.use(express.json());

// Nossa lista de filmes para assistir depois, armazenada na memória do servidor.
// CUIDADO: Se o servidor for reiniciado, essa lista será perdida!
let filmesParaAssistir = [
    { id: 'tt0133093', titulo: 'Matrix', ano: 1999, posterUrl: 'https://image.tmdb.org/t/p/w500/lDqMDI3xpbB9UQRyeXfei0MXhqb.jpg' },
    { id: 'tt0816692', titulo: 'Interestelar', ano: 2014, posterUrl: 'https://m.media-amazon.com/images/M/MV5BMjIxNTU4MzY4MF5BMl5BanBnXkFtZTgwMzM4ODI3MjE@._V1_SX300.jpg' },
    { id: 'tt0111161', titulo: 'Um Sonho de Liberdade', ano: 1994, posterUrl: 'https://image.tmdb.org/t/p/w500/xSnM4ahmz692msbMTBsfBWHvR3M.jpg' }
];

// 1. Endpoint GET: Para obter todos os filmes na lista "Assistir Depois".
// Exemplo: GET http://127.0.0.1:3000/assistirDepois
app.get('/assistirDepois', (req, res) => {
    console.log('Requisição GET recebida para /assistirDepois');
    res.json(filmesParaAssistir); // Retorna a lista completa de filmes como JSON.
});

// 2. Endpoint POST: Para adicionar um novo filme à lista "Assistir Depois".
// Exemplo: POST http://127.0.0.1:3000/assistirDepois
// Corpo da requisição (JSON): { "id": "ttXXXXXXX", "titulo": "Nome do Filme", "ano": YYYY, "posterUrl": "URL_do_poster" }
app.post('/assistirDepois', (req, res) => {
    const novoFilme = req.body; // Pega o objeto JSON enviado no corpo da requisição.

    // Validação básica: verifica se o filme tem ID e título.
    if (!novoFilme || !novoFilme.id || !novoFilme.titulo) {
        return res.status(400).json({ message: 'Dados do filme inválidos. ID e título são obrigatórios.' });
    }

    // Verifica se o filme já existe na lista para evitar duplicatas.
    const filmeExistente = filmesParaAssistir.find(filme => filme.id === novoFilme.id);
    if (filmeExistente) {
        return res.status(409).json({ message: 'Este filme já está na sua lista!' }); // 409 Conflict.
    }

    filmesParaAssistir.push(novoFilme); // Adiciona o novo filme ao array.
    console.log('Novo filme adicionado à lista:', novoFilme);
    // Retorna a lista atualizada com status 201 (Created), indicando que um novo recurso foi criado.
    res.status(201).json(filmesParaAssistir);
});

// 3. Endpoint DELETE: Para remover um filme da lista "Assistir Depois".
// Exemplo: DELETE http://127.0.0.1:3000/assistirDepois/tt0133093 (onde tt0133093 é o ID do filme)
app.delete('/assistirDepois/:idFilme', (req, res) => {
    const idFilmeParaRemover = req.params.idFilme; // Pega o ID do filme da URL.

    // Encontra o índice do filme no array.
    const indiceFilme = filmesParaAssistir.findIndex(filme => filme.id === idFilmeParaRemover);

    if (indiceFilme > -1) { // Se o filme for encontrado (índice maior ou igual a 0).
        filmesParaAssistir.splice(indiceFilme, 1); // Remove o filme do array.
        console.log(`Filme com ID ${idFilmeParaRemover} removido da lista.`);
        res.json({ message: 'Filme removido com sucesso!', listaAtualizada: filmesParaAssistir });
    } else {
        // Se o filme não for encontrado, retorna um erro 404 (Not Found).
        res.status(404).json({ message: 'Filme não encontrado na lista.' });
    }
});

// Inicia o servidor na porta especificada.
app.listen(port, () => {
    console.log('Servidor de Filmes rodando em http://127.0.0.1:' + port);
    console.log('Endpoints disponíveis:');
    console.log('  GET /assistirDepois - Retorna todos os filmes na lista');
    console.log('  POST /assistirDepois - Adiciona um novo filme à lista');
    console.log('  DELETE /assistirDepois/:idFilme - Remove um filme da lista');
});