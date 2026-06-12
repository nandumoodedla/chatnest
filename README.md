npm create vite@latest . -- --template react
npm install
npm install @supabase/supabase-js
npm install react-router-dom
npm install axios

#for backend run
 uvicorn app.main:app --reload


# for docker running 
docker compose down
docker compose up --build 

# requirements if you want to add new features and adding new packages
npm install axios
npm install react-router-dom
npm install @supabase/supabase-js