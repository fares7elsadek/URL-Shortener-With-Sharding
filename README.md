# URL Shortener with Database Sharding

This project is a practical example of implementing **Database Sharding** using Node.js and PostgreSQL. It is a URL shortener application that distributes its data across 3 separate PostgreSQL database instances (shards) using consistent hashing.

## What is Database Sharding?

Database Sharding is a scaling technique where a large database is divided into smaller, faster, and more easily managed parts called **shards**. Each shard is an independent database, and collectively, the shards make up a single logical database. 

**Why use Sharding?**
- **Horizontal Scaling (Scale-out):** Instead of upgrading a single server with more RAM or CPU (vertical scaling), sharding allows you to add more machines to distribute the load.
- **Improved Performance:** Queries run faster because they only search a subset of the data rather than the entire dataset.
- **High Availability:** If one shard goes down, the application can still function for the data residing on the other healthy shards.

## Project Architecture

This application consists of:
1.  **Node.js/Express API**: The application logic that handles URL shortening and redirection.
2.  **PostgreSQL Shards**: 3 independent PostgreSQL containers (`pgshard1`, `pgshard2`, `pgshard3`).
3.  **pgAdmin**: A web-based administration tool to easily view and manage the databases.
4.  **HashRing**: The `hashring` npm package is used to implement consistent hashing.

### How Sharding is Implemented

1.  **Consistent Hashing**: The application uses a hash ring initialized with the ports of the three database instances (`5430`, `5431`, `5432`).
2.  **Generating the Key**: When a new long URL is submitted, the application generates a SHA-256 hash of the URL and takes the first 5 characters. This 5-character string becomes the `urlId`.
3.  **Routing**: The `urlId` is passed to the HashRing, which deterministically maps it to one of the three PostgreSQL servers.
4.  **Data Storage/Retrieval**: The application connects directly to the mapped server to either insert the new `URL_TABLE` record or fetch the original URL for redirection.

## Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose
- [Node.js](https://nodejs.org/)

## Setup & Running

1. **Start the Database Shards:**
   Use Docker Compose to spin up the 3 PostgreSQL instances and pgAdmin. This step also runs `init.sql` on each database to create the required `URL_TABLE`.
   ```bash
   docker-compose up -d
   ```

2. **Install Dependencies:**
   Navigate to the project directory and install the required Node modules.
   ```bash
   npm install
   ```

3. **Run the Application:**
   Start the Node.js Express server.
   ```bash
   node index.js
   ```
   The application will run on `http://localhost:5000`.

## API Endpoints

### 1. Create a Short URL
- **Endpoint**: `POST /`
- **Query Parameter**: `url` (The original long URL)
- **Example**:
  ```bash
  curl -X POST "http://localhost:5000/?url=https://github.com/fares7elsadek/URL-Shortener-With-Sharding"
  ```
- **Response**: Returns the generated `urlId`, the original `url`, and the `server` (port) it was sharded to.
  ```json
  {
      "urlId": "a1b2c",
      "url": "https://github.com/fares7elsadek/URL-Shortener-With-Sharding",
      "server": "5431"
  }
  ```

### 2. Redirect to Original URL
- **Endpoint**: `GET /:urlId`
- **Example**:
  Open `http://localhost:5000/a1b2c` in your browser.
- **Action**: The application identifies which shard holds `a1b2c`, retrieves the original URL, and redirects you.

## Exploring the Databases with pgAdmin

You can verify that data is being distributed across the different shards using pgAdmin.
1. Open your browser and go to `http://localhost:5050`.
2. Login with the credentials defined in `docker-compose.yml`:
   - **Email**: `admin@example.com`
   - **Password**: `admin`
3. Add a new Server for each shard:
   - **Host name**: `pgshard1` (or `pgshard2`, `pgshard3`)
   - **Port**: `5432` (Internal Docker network port)
   - **Username**: `user`
   - **Password**: `password`
4. Query the `URL_TABLE` in each database to see how the generated URLs are distributed.
