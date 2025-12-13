# Usar a imagem oficial do Node.js como base
FROM node:18-alpine AS build

# Definir diretório de trabalho
WORKDIR /app

# Copiar package.json e package-lock.json (se existir)
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar todo o código fonte
COPY . .

# Fazer o build da aplicação
RUN npm run build

# Usar nginx para servir a aplicação
FROM nginx:alpine

# Copiar os arquivos buildados para o nginx
COPY --from=build /app/build /usr/share/nginx/html

# Copiar configuração personalizada do nginx (opcional)
COPY nginx.conf /etc/nginx/nginx.conf

# Expor a porta 80
EXPOSE 80

# Comando para iniciar o nginx
CMD ["nginx", "-g", "daemon off;"]
