# 🚀 Production-Grade DevSecOps CI/CD Pipeline on AWS Free Tier

[![CI & DevSecOps Pipeline](https://github.com/USERNAME/devops-cloud-api/actions/workflows/ci.yml/badge.svg)](https://github.com/USERNAME/devops-cloud-api/actions/workflows/ci.yml)
[![Docker Image](https://img.shields.io/badge/Docker-Ready-blue.svg?logo=docker)](https://hub.docker.com/)
[![AWS EC2](https://img.shields.io/badge/AWS-EC2%20Free%20Tier-orange.svg?logo=amazon-aws)](https://aws.amazon.com/)
[![Security: Trivy & Gitleaks](https://img.shields.io/badge/Security-Trivy%20%7C%20Gitleaks-brightgreen.svg?logo=security)](https://aquasecurity.github.io/trivy/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An end-to-end, automated **DevSecOps CI/CD pipeline** deploying a containerized microservice to **AWS EC2 (Free Tier)**. Features automated testing, SAST & secret scanning, Trivy container vulnerability analysis, multi-stage Docker builds, and zero-downtime SSH-based continuous deployment.

---

## 🏗️ Architecture & Pipeline Overview

```mermaid
flowchart TD
    subgraph Developer Workflow
        DEV[Developer Commits Code] -->|git push| GH[GitHub Repository]
    end

    subgraph Continuous Integration & DevSecOps [GitHub Actions CI]
        GH -->|Trigger| J1[Job 1: Lint & Unit Tests]
        J1 --> J2[Job 2: Security & Secret Audits]
        J2 -. Gitleaks .-> S1[Secret Leak Detection]
        J2 -. NPM Audit .-> S2[Dependency SAST Check]
        J2 --> J3[Job 3: Multi-Stage Docker Build]
        J3 --> T1[Trivy Container Vulnerability Scan]
        T1 -->|Pass & on main branch| DH[Publish Image to Docker Hub]
    end

    subgraph Continuous Deployment [GitHub Actions CD]
        DH -->|Workflow Run Hook| CD[Deploy Job: Appleboy SSH Action]
        CD -->|Secure SSH Key| EC2[AWS EC2 Ubuntu Instance]
        EC2 -->|docker pull & run| RUN[Production Container running on Port 80]
        RUN -->|Healthcheck verified| DONE[Release Live]
    end
```

---

## 🛠️ Tech Stack & DevOps Tools

| Category | Tools / Services Used |
| :--- | :--- |
| **Microservice Backend** | Node.js, Express, Helmet (Security Headers), Jest, Supertest, Prom-client (Prometheus metrics) |
| **Containerization** | Docker (Multi-stage build, Alpine runtime, non-root user `USER node`, dumb-init) |
| **Local Orchestration** | Docker Compose with container healthchecks |
| **CI/CD Automation** | GitHub Actions (Custom multi-job workflow with caching & artifact storage) |
| **DevSecOps Scanning** | **Aqua Security Trivy** (Container CVE scan), **Gitleaks** (Secrets scan), **NPM Audit** |
| **Cloud Hosting** | **AWS EC2 Free Tier (`t2.micro` / `t3.micro`)** |
| **Deployment Strategy** | Automated Containerized Deployment via SSH with zero manual server intervention |

---

## 📁 Project Structure

```
├── .github/
│   └── workflows/
│       ├── ci.yml               # Automated CI, testing, DevSecOps & registry push
│       └── cd.yml               # Automated deployment to AWS EC2 via SSH
├── scripts/
│   └── setup_ec2.sh            # 1-click provisioning script for AWS EC2 instance
├── src/
│   ├── app.js                  # Express API, middleware, healthcheck & metrics
│   └── server.js               # Application bootstrap & graceful shutdown handler
├── tests/
│   └── app.test.js             # Automated unit tests with Jest & Supertest
├── .dockerignore               # Optimized Docker build context
├── .env.example                # Sample environment variables
├── .gitignore                  # Git ignore rules
├── Dockerfile                  # Production-hardened multi-stage Docker build
├── docker-compose.yml          # Local multi-container setup
└── package.json                # Project dependencies & scripts
```

---

## ⚡ Quick Start: Running Locally

### 1. Run with Node.js
```bash
# Install dependencies
npm install

# Run automated tests and view coverage
npm test

# Start in development mode
npm run dev
```

### 2. Run with Docker Compose
```bash
# Build and launch container in background
docker compose up -d --build

# Verify container health
curl http://localhost:5000/api/v1/health

# View Prometheus metrics
curl http://localhost:5000/metrics

# Teardown
docker compose down
```

---

## ☁️ Step-by-Step AWS Free Tier Deployment Guide

### Step 1: Launch an AWS EC2 Free Tier Instance
1. Log in to the [AWS Management Console](https://aws.amazon.com/console/).
2. Navigate to **EC2** → **Launch Instance**:
   - **Name**: `devops-pipeline-server`
   - **AMI**: `Ubuntu Server 22.04 LTS` or `24.04 LTS` (Free tier eligible)
   - **Instance Type**: `t2.micro` (or `t3.micro`)
   - **Key Pair**: Create new key pair (e.g., `devops-key.pem`) and download it.
   - **Security Group Rules**:
     - Allow `SSH` (Port 22) from your IP or `0.0.0.0/0`
     - Allow `HTTP` (Port 80) from `0.0.0.0/0`
     - Allow `HTTPS` (Port 443) from `0.0.0.0/0`
3. Click **Launch Instance**.

### Step 2: Initialize Docker on EC2
Connect to your EC2 instance via SSH:
```bash
ssh -i devops-key.pem ubuntu@<YOUR_EC2_PUBLIC_IP>
```
Run the automated setup script:
```bash
curl -fsSL https://raw.githubusercontent.com/USERNAME/devops-cloud-api/main/scripts/setup_ec2.sh | bash
```

### Step 3: Configure GitHub Secrets
In your GitHub repository, go to **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret Name | Description | Value |
| :--- | :--- | :--- |
| `DOCKERHUB_USERNAME` | Docker Hub username | Your Docker Hub ID |
| `DOCKERHUB_TOKEN` | Docker Hub Access Token | [Generate from Docker Hub Account Settings](https://hub.docker.com/settings/security) |
| `EC2_HOST` | Public IP or DNS of EC2 | `54.x.x.x` |
| `EC2_USER` | Default username for Ubuntu AMI | `ubuntu` |
| `EC2_SSH_KEY` | Private Key contents | Paste entire contents of `devops-key.pem` (including `-----BEGIN ... -----`) |

---

## 📄 Resume Bullet Points (Copy & Customize for Your CV)

- **DevSecOps Automated CI/CD Pipeline (AWS, Docker, GitHub Actions, Trivy)**
  - *Architected a zero-touch CI/CD pipeline using GitHub Actions, automating unit testing, static code analysis, and continuous deployment to AWS EC2.*
  - *Engineered a multi-stage, non-root Docker container image reducing image footprint to under 100MB and minimizing runtime attack surface.*
  - *Implemented DevSecOps practices by integrating Aqua Trivy and Gitleaks security scans to block critical CVEs and credential exposures before registry publishing.*
  - *Configured live Prometheus health monitoring endpoints and container lifecycle hooks ensuring high availability and zero-downtime updates.*
