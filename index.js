const app = require('express')();
const {Client} = require('pg');
const crypto = require("crypto");
const HashRing = require("hashring");
const hr = new HashRing();


hr.add("5430")
hr.add("5431")
hr.add("5432")


const clients = {
    "5430" : new Client ({
        "host": "localhost",
        "port": "5430",
        "user": "user",
        "password": "password",
        "database": "sharding"
    }),
     "5431" : new Client ({
        "host": "localhost",
        "port": "5431",
        "user": "user",
        "password": "password",
        "database": "sharding"
    }),
     "5432" : new Client ({
        "host": "localhost",
        "port": "5432",
        "user": "user",
        "password": "password",
        "database": "sharding"
    })
}

connect();
async function connect() {
    await clients["5430"].connect();
    await clients["5431"].connect();
    await clients["5432"].connect();
}


app.get('/:urlId',async (req,res) =>{
    const urlId = req.params.urlId;
    const server = hr.get(urlId);
    const result = await clients[server].query("SELECT * FROM URL_TABLE WHERE URL_ID = $1", [urlId]);
    if (result.rowCount > 0) {
        res.redirect(result.rows[0].url)
    }
    else
      res.sendStatus(404)

});

app.post('/', async (req,res)=>{
    const url = req.query.url;
    const hash = crypto.createHash("sha256").update(url).digest("base64");
    const urlId = hash.substring(0,5);
    const server = hr.get(urlId);
    await clients[server].query("INSERT INTO URL_TABLE (URL, URL_ID) VALUES ($1,$2)",[url,urlId])
    res.send({
        urlId,
        url,
        server
    })
});

app.listen(5000,()=>{
    console.log("Listening 5000");
})