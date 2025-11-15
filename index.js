const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config()
const PORT = process.env.PORT || 3000;


// Middleware
app.use(cors());
app.use(express.json());


const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.knxzg.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const booksCollection = client.db('BooksStoreDB').collection('books');

    // Get all books
    app.get('/books', async (req, res) => {
      try {
        const books = await booksCollection.find().toArray();
        res.json(books);
      } catch (error) {
        res.status(500).json({ message: 'Error fetching books', error: error.message });
      }
    });

    // Create a new book
    app.post('/books', async (req, res) => {
      try {
        const newBook = req.body;
        const result = await booksCollection.insertOne(newBook);
        res.status(201).json({ message: 'Book created successfully', result, bookId: result.insertedId });
      } catch (error) {
        console.error('Create error:', error);
        res.status(500).json({ message: 'Error creating book', error: error.message });
      }
    });

    // Update a book
    app.put('/books/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const updatedBook = req.body;
        
        // Remove _id from the update payload to avoid immutable field error
        const { _id, ...bookData } = updatedBook;
        
        const result = await booksCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: bookData }
        );
        
        if (result.matchedCount === 0) {
          return res.status(404).json({ message: 'Book not found' });
        }
        
        res.json({ message: 'Book updated successfully', result });
      } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ message: 'Error updating book', error: error.message });
      }
    });

    // Delete a book
    app.delete('/books/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await booksCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
          return res.status(404).json({ message: 'Book not found' });
        }
        res.json({ message: 'Book deleted successfully', result });
      } catch (error) {
        res.status(500).json({ message: 'Error deleting book', error: error.message });
      }
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.get('/', (req, res) => {
    res.send('Welcome to the Book Store API');
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

