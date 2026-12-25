CREATE TABLE public.restaurants (
  id text PRIMARY KEY,
  name text NOT NULL,
  cuisine text NOT NULL,
  eta_minutes integer NOT NULL,
  delivery_fee integer NOT NULL,
  sort integer NOT NULL DEFAULT 0
);
CREATE TABLE public.dishes (
  id text PRIMARY KEY,
  restaurant_id text NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  price integer NOT NULL,
  is_veg boolean NOT NULL DEFAULT false,
  sort integer NOT NULL DEFAULT 0
);
CREATE INDEX dishes_restaurant_id_idx ON public.dishes (restaurant_id);

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dish_id text NOT NULL REFERENCES public.dishes(id) ON DELETE CASCADE,
  user_id uuid,
  author_name text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL DEFAULT '',
  photo_paths text[] NOT NULL DEFAULT '{}',
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_dish_created_idx ON public.reviews (dish_id, created_at DESC);
CREATE INDEX reviews_user_id_idx ON public.reviews (user_id);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  items jsonb NOT NULL,
  subtotal integer NOT NULL,
  delivery_total integer NOT NULL,
  total integer NOT NULL,
  status text NOT NULL DEFAULT 'placed',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user_created_idx ON public.orders (user_id, created_at DESC);

GRANT SELECT ON public.restaurants, public.dishes, public.reviews TO anon, authenticated;
GRANT INSERT ON public.reviews TO authenticated;
GRANT SELECT, INSERT ON public.orders TO authenticated;
GRANT ALL ON public.restaurants, public.dishes, public.reviews, public.orders TO service_role;

ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read restaurants" ON public.restaurants FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read dishes" ON public.dishes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Customers post their own reviews" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND is_sample = false);
CREATE POLICY "Customers read their own orders" ON public.orders FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));
CREATE POLICY "Customers place their own orders" ON public.orders FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE VIEW public.dish_ratings WITH (security_invoker = on) AS
  SELECT dish_id, round(avg(rating)::numeric, 1)::float8 AS average, count(*)::integer AS review_count
  FROM public.reviews GROUP BY dish_id;
GRANT SELECT ON public.dish_ratings TO anon, authenticated, service_role;

CREATE POLICY "Customers upload review photos to their own folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'review-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);

INSERT INTO public.restaurants (id, name, cuisine, eta_minutes, delivery_fee, sort) VALUES
  ('nawabs', 'Nawab''s Dum Biryani', 'Hyderabadi', 35, 39, 1),
  ('maharaja', 'Maharaja Thali House', 'North Indian', 30, 29, 2),
  ('dosa-durbar', 'Dosa Durbar', 'South Indian', 20, 19, 3),
  ('crown-crust', 'Crown Crust Pizzeria', 'Pizza & Italian', 40, 49, 4);

INSERT INTO public.dishes (id, restaurant_id, name, description, price, is_veg, sort) VALUES
  ('chicken-biryani', 'nawabs', 'Chicken Dum Biryani', 'Long-grain basmati slow-cooked with saffron and tender chicken, sealed in the pot.', 289, false, 1),
  ('mutton-biryani', 'nawabs', 'Mutton Biryani', 'Falling-off-the-bone mutton layered with fragrant rice and fried onions.', 379, false, 2),
  ('paneer-biryani', 'nawabs', 'Paneer Tikka Biryani', 'Char-grilled paneer tikka folded into spiced dum rice.', 249, true, 3),
  ('double-ka-meetha', 'nawabs', 'Double Ka Meetha', 'Hyderabadi bread pudding soaked in saffron milk with nuts.', 119, true, 4),
  ('butter-chicken', 'maharaja', 'Butter Chicken', 'Tandoori chicken in a silky tomato and butter gravy.', 329, false, 1),
  ('dal-makhani', 'maharaja', 'Dal Makhani', 'Black lentils simmered overnight with cream and butter.', 219, true, 2),
  ('garlic-naan', 'maharaja', 'Garlic Naan', 'Tandoor-baked bread brushed with garlic butter and coriander.', 59, true, 3),
  ('paneer-butter-masala', 'maharaja', 'Paneer Butter Masala', 'Soft paneer cubes in a rich, mildly sweet tomato gravy.', 279, true, 4),
  ('masala-dosa', 'dosa-durbar', 'Masala Dosa', 'Crisp golden dosa filled with spiced potato, with sambar and chutneys.', 129, true, 1),
  ('idli-sambar', 'dosa-durbar', 'Idli Sambar', 'Four steamed rice cakes with hot sambar and coconut chutney.', 89, true, 2),
  ('medu-vada', 'dosa-durbar', 'Medu Vada', 'Crunchy lentil doughnuts, fluffy inside, served with sambar.', 79, true, 3),
  ('filter-coffee', 'dosa-durbar', 'Filter Coffee', 'Strong South Indian decoction with frothy hot milk.', 49, true, 4),
  ('margherita', 'crown-crust', 'Margherita Pizza', 'Wood-fired base, San Marzano tomato, fresh mozzarella and basil.', 299, true, 1),
  ('peri-peri-chicken', 'crown-crust', 'Peri Peri Chicken Pizza', 'Spicy peri peri chicken, onions and peppers on a blistered crust.', 399, false, 2),
  ('garlic-bread', 'crown-crust', 'Cheesy Garlic Bread', 'Toasted garlic loaf under a blanket of melted cheese.', 149, true, 3),
  ('tiramisu', 'crown-crust', 'Tiramisu', 'Coffee-soaked sponge layered with mascarpone and cocoa.', 189, true, 4);

INSERT INTO public.reviews (dish_id, author_name, rating, body, is_sample, created_at) VALUES
  ('chicken-biryani', 'Ananya R.', 5, 'Proper dum biryani. Rice was fluffy and the chicken was juicy.', true, now() - interval '2 days'),
  ('chicken-biryani', 'Rohit S.', 4, 'Great flavour, could use a little more raita.', true, now() - interval '9 days'),
  ('chicken-biryani', 'Meera K.', 5, 'Best biryani I have ordered this month.', true, now() - interval '16 days'),
  ('mutton-biryani', 'Farhan A.', 5, 'Mutton was so tender. Worth the price.', true, now() - interval '4 days'),
  ('mutton-biryani', 'Divya P.', 4, 'Rich and aromatic, portion is generous.', true, now() - interval '20 days'),
  ('paneer-biryani', 'Sneha T.', 4, 'Smoky paneer, nicely spiced rice.', true, now() - interval '6 days'),
  ('double-ka-meetha', 'Imran H.', 5, 'Just like the one at weddings.', true, now() - interval '12 days'),
  ('butter-chicken', 'Karan M.', 5, 'Creamy, smoky and not too sweet. Perfect with naan.', true, now() - interval '1 day'),
  ('butter-chicken', 'Priya N.', 4, 'Lovely gravy. Chicken pieces were a bit small.', true, now() - interval '8 days'),
  ('dal-makhani', 'Arjun V.', 5, 'Slow-cooked taste, very comforting.', true, now() - interval '5 days'),
  ('garlic-naan', 'Neha G.', 4, 'Soft and still warm when it arrived.', true, now() - interval '3 days'),
  ('paneer-butter-masala', 'Tanvi J.', 4, 'Paneer was fresh and soft.', true, now() - interval '11 days'),
  ('masala-dosa', 'Lakshmi I.', 5, 'Crisp even after delivery. Chutneys were fresh.', true, now() - interval '2 days'),
  ('masala-dosa', 'Vikram B.', 3, 'Tasty but the sambar was lukewarm.', true, now() - interval '14 days'),
  ('idli-sambar', 'Suresh D.', 5, 'Soft idlis, great sambar.', true, now() - interval '7 days'),
  ('medu-vada', 'Kavya L.', 4, 'Crunchy outside, fluffy inside.', true, now() - interval '10 days'),
  ('filter-coffee', 'Raghav C.', 5, 'Strong and frothy, the real thing.', true, now() - interval '1 day'),
  ('margherita', 'Aisha Q.', 4, 'Thin, blistered crust and good cheese.', true, now() - interval '3 days'),
  ('peri-peri-chicken', 'Dev W.', 5, 'Properly spicy. Loaded with chicken.', true, now() - interval '5 days'),
  ('peri-peri-chicken', 'Ritika F.', 4, 'Good heat, crust was slightly chewy.', true, now() - interval '18 days'),
  ('garlic-bread', 'Nikhil O.', 4, 'Very cheesy, very garlicky.', true, now() - interval '9 days'),
  ('tiramisu', 'Sara E.', 5, 'Light, creamy and not too sweet.', true, now() - interval '6 days');