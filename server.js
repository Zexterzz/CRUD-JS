//IMPORTS
const express = require('express')
const app = express();
const port = 3000;
const path = require('path');
const mysql = require ('mysql2');
const res = require('express/lib/response');
const { Script } = require('vm');

app.use(express.static(path.join(__dirname, 'public')));

//CONFIGURAR A CONEXAO COM O BANCO DE DADOS 

// COLOQUE AS CONFIGUAÇÕES DO SEU BANCO DE DADOS AQUI 
const connection = mysql.createConnection({
  host: '',
  user: '',
  password: '',
  database: '',
  port: 3302
});

// CONECTAR COM O BANCO DE DADOS
connection.connect( err =>{ 

    if(err){
      console.error('Erro ao conectar ao banco de dados', err);
      return;      
    }
    console.log('Conectado ao banco de dados');
 });

 app.use( express.urlencoded (  { extended: true }  )  );

// ROTAS (ENDPOINTS)  // MIDDLEWARE
app.get('/',  (req, res)=>{
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/inserirCliente', (req, res)=>{
  const { nome,  email, telefone, endereco } = req.body;

  const sql = 'CALL inserirCliente(?, ?, ?, ?)';
  connection.query(sql, [nome,  email, telefone, endereco],
    (err, results)=>{
      if(err){
        console.error('Erro ao inserir cliente', err);
        return;
      }
      res.redirect('/?mensagem=sucesso');
    });
});

app.post('/consultarCliente', (req,res)=>{

   const {nome}= req.body;

  // depuração const nome = 'Luis'
  const sql = 'CALL consultarClientes(?)';

  connection.query(sql, [nome], (err, results)=>{
    if(err){
      console.error('Erro ao consultar clientes', err);
      res.send('Erro ao consultar clientes');
      return;
    }
    const clientes = results[0];

    res.send(` 
      
      <script>
      localStorage.setItem('clientes', '${JSON.stringify(clientes)}')
      localStorage.setItem(' consultaRealizada ' , ' true ');
      window.location.href = '/consultarCliente.html';

      </script>
      
      
      `);
  
  });

  app.post('/editarCliente', (req,res)=>{
    const {id, nome, email, telefone, endereco}= req.body;
    const sql = 'CALL atualizarCliente (?, ?, ?, ?, ?)'

    connection.query(sql, [id, nome, email, telefone, endereco], (err, results)=>{
    if(err){
      console.error('Erro ao editar cliente', err);
      res.send('Erro ao editar cliente');
      return;
    }
    res.redirect('/consultarCliente.html?mensagem=editada')
  })

})

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

})
