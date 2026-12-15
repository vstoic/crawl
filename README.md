# Crawl

Plan your next outing, stop by stop. Find food, bar and city crawls other people have mapped out, or string together your own favorite places.

**[Open Crawl](https://crawl-w52w.onrender.com)** (the first visit can take up to a minute while the server wakes up)

![The Crawl home page, with a map of the top-voted crawl](docs/home.jpg)

## What you can do

* Browse crawls by category, or search by name, place or area
* See every stop in order on a map
* Vote for crawls and leave comments
* Make your own crawl: pick venues, put them in order, and watch the route appear
* Add venues with a photo, website and address
* Look around without signing up, using the demo account

| A crawl | Making a crawl | On a phone |
| --- | --- | --- |
| ![A crawl page](docs/crawl.jpg) | ![The new crawl form](docs/form.jpg) | ![Crawl on a phone](docs/phone.jpg) |

## Built with

MongoDB, Express, React, Redux and Node. Maps and address search come from [OpenStreetMap](https://www.openstreetmap.org/copyright) through Leaflet. Photos are stored on Cloudinary.

## Run it yourself

You need Node 18 or newer and a MongoDB database.

1. Run `npm install`, then `npm install --prefix frontend`
2. Create `config/keys_dev.js`:

   ```js
   module.exports = {
     mongoURI: "your MongoDB address",
     secretOrKey: "any long random text"
   };
   ```
3. Run `npm run dev` and open http://localhost:3000

## Tests

`npm test` starts the API on a throwaway database and checks who can see and change what. The first run downloads MongoDB.

## Made by

[Mohammad Rizwan](https://github.com/mrizwan83), [Victor Cheng](https://github.com/vstoic), [Tara Oliver](https://github.com/Tara-Oliver) and [Tom Léger](https://github.com/legertom)
