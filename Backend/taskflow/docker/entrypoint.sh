#!/bin/sh
set -e

echo "Running migrations..."
npm run migrate:up

echo "Seeding database..."
npm run seed

echo "Starting API..."
npm start