# Docker Deployment Guide

## Prerequisites

- Docker Desktop installed (https://www.docker.com/products/docker-desktop)
- Docker also works on Linux servers

## Option 1: Local Docker Compose (Testing)

### Step 1: Prepare Environment

```bash
# Copy environment template
cp backend/.env.example backend/.env

# Edit with your settings
nano backend/.env
```

Update in `backend/.env`:

```env
DB_PASSWORD=your_secure_password
JWT_SECRET=generate_a_new_secret_string
NODE_ENV=development
```

### Step 2: Build and Start Services

**Windows:**

```bash
# Give permissions to script
Run deploy.bat
```

**Linux/Mac:**

```bash
# Give permissions
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

**Manual Docker Compose:**

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Stop services
docker-compose down
```

### Step 3: Access Services

```
Backend:   http://localhost:3001
Frontend:  http://localhost
Database:  localhost:5432
```

### Step 4: Test

```bash
# Test backend
curl http://localhost:3001/health

# Test database
docker-compose exec postgres psql -U postgres -d internshipdb -c "SELECT version();"

# View Prisma Studio
docker-compose exec backend npx prisma studio
```

---

## Option 2: Docker Compose on VPS/Server

### Step 1: Server Setup

```bash
# Ubuntu/Debian server
sudo apt-get update && sudo apt-get install -y docker.io docker-compose

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (optional)
sudo usermod -aG docker $USER
newgrp docker
```

### Step 2: Clone Repository

```bash
# Clone your project
git clone <your-repo-url>
cd Internship-Management-System

# Create production .env
cp backend/.env.example backend/.env.production
nano backend/.env.production
```

### Step 3: Deploy

```bash
# Build and start
docker-compose -f docker-compose.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend

# Monitor database
docker-compose exec postgres psql -U postgres
```

### Step 4: Setup Reverse Proxy (Nginx)

```bash
# Install nginx
sudo apt-get install -y nginx

# Create nginx config
sudo nano /etc/nginx/available-sites/internship.conf
```

Nginx config:

```nginx
upstream backend {
    server localhost:3001;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Enable gzip
    gzip on;

    # Root directory for frontend
    root /path/to/Frontend/dist;
    index index.html;

    # Frontend files
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/internship.conf /etc/nginx/sites-enabled/

# Test nginx
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx

# Get SSL certificate (Let's Encrypt)
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
```

### Step 5: Database Backups

```bash
# Create backup script
vi backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/db"
mkdir -p $BACKUP_DIR

DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U postgres internshipdb | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/backup_$DATE.sql.gz"
```

```bash
# Make executable
chmod +x backup-db.sh

# Schedule with cron (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /path/to/backup-db.sh
```

---

## Option 3: Docker Build & Push to Registry

### Build Images

```bash
# Build backend image
cd backend
docker build -t yourusername/internship-backend:latest .
docker build -t yourusername/internship-backend:v1.0.0 .

# Build frontend image
cd ../Frontend
docker build -f Dockerfile.prod -t yourusername/internship-frontend:latest .

# Push to Docker Hub
docker push yourusername/internship-backend:latest
docker push yourusername/internship-frontend:latest
```

### Deploy from Remote Registry

```bash
# Pull and run images
docker pull yourusername/internship-backend:latest
docker pull yourusername/internship-frontend:latest

# Run with docker-compose using remote images
# Update docker-compose.yml to use image URLs instead of build
```

---

## Troubleshooting Docker Deployment

### Services Won't Start

```bash
# Check docker is running
docker ps

# Check logs
docker-compose logs backend
docker-compose logs postgres

# Rebuild images
docker-compose build --no-cache

# Remove old containers
docker-compose down -v
docker-compose up -d
```

### Database Won't Connect

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check container logs
docker logs internship_postgres

# Access database directly
docker-compose exec postgres psql -U postgres

# Check connection from backend
docker-compose exec backend node -e "
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.query('SELECT 1', (err) => {
    if (err) console.error('Connection failed:', err);
    else console.log('Connected!');
    process.exit(0);
  });
"
```

### Port Already in Use

```bash
# Find process using port
lsof -i :3001  # Linux/Mac
netstat -ano | findstr :3001  # Windows

# Change ports in docker-compose.yml
# Or kill the process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### High CPU/Memory Usage

```bash
# Monitor resource usage
docker stats

# Limit resources in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
```

---

## Best Practices

1. **Never commit .env** - Use .env.example templates
2. **Use named volumes** - For persistent data
3. **Set restart policies** - `restart: unless-stopped`
4. **Use healthchecks** - To detect unhealthy services
5. **Enable logging** - Monitor container logs
6. **Backup database regularly** - Automated daily backups
7. **Use environment variables** - Not hardcoded values
8. **Keep images updated** - Regularly rebuild and push
9. **Use tags** - For version control (v1.0.0, latest)
10. **Monitor resources** - CPU, memory, disk usage

---

## Useful Docker Commands

```bash
# View running containers
docker ps
docker ps -a  # Including stopped

# View logs
docker logs <container_id>
docker logs -f <container_id>  # Follow logs

# Execute command in container
docker exec -it <container_id> /bin/bash
docker exec -it <container_id> npx prisma studio

# Stop/start services
docker-compose stop
docker-compose start
docker-compose restart

# Remove everything
docker-compose down
docker-compose down -v  # Remove volumes too

# Clean up unused images
docker image prune

# Check resource usage
docker stats
```

---

## Cost Estimate

| Component                               | Cost            |
| --------------------------------------- | --------------- |
| Basic VPS (2GB RAM, 1 vCPU)             | $3-5/month      |
| Or: Linode, DigitalOcean, AWS Lightsail | Same range      |
| Domain name                             | $5-15/year      |
| SSL Certificate (Let's Encrypt)         | Free            |
| **Total**                               | **~$4-5/month** |

---

## Next Steps

1. Test locally with Docker Compose
2. Deploy to testing VPS first
3. Configure domain and SSL
4. Set up automated backups
5. Configure monitoring and alerts
6. Set up CI/CD for automatic deployments

---

**Need help?** Check Docker documentation: https://docs.docker.com/
