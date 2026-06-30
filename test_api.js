const http = require('http');

http.get('http://localhost:3000/products/company/9', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => console.log(res.statusCode, data.substring(0, 200)));
}).on('error', (err) => console.log("Error: " + err.message));
