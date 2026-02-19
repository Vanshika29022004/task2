const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

const notesFile = path.join(__dirname, 'notes.txt');

// ensure notes file exists
if (!fs.existsSync(notesFile)) {
  fs.writeFileSync(notesFile, '');
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const query = parsed.query;

  if (req.method === 'GET') {
    if (pathname === '/add') {
      const note = query.note;
      if (!note) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'text/plain');
        res.end('Bad Request');
        return;
      }
      // append note
      fs.appendFile(notesFile, note + '\n', err => {
        if (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'text/plain');
          res.end('Internal Server Error');
          return;
        }
        res.setHeader('Content-Type', 'text/plain');
        res.end('Note Added Successfully');
      });
    } else if (pathname === '/notes') {
      fs.readFile(notesFile, 'utf8', (err, data) => {
        if (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'text/plain');
          res.end('Internal Server Error');
          return;
        }
        const trimmed = data.trim();
        if (!trimmed) {
          res.setHeader('Content-Type', 'text/plain');
          res.end('No Notes Found');
          return;
        }
        res.setHeader('Content-Type', 'text/plain');
        res.end(data);
      });
    } else if (pathname === '/clear') {
      fs.writeFile(notesFile, '', err => {
        if (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'text/plain');
          res.end('Internal Server Error');
          return;
        }
        res.setHeader('Content-Type', 'text/plain');
        res.end('All Notes Deleted');
      });
    } else {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain');
      res.end('Not Found');
    }
  } else {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Method Not Allowed');
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
