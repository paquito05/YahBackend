-- Limpiar tablas en orden (respetando FK)
SET session_replication_role = 'replica';

TRUNCATE TABLE whatsapp_log CASCADE;
TRUNCATE TABLE payment CASCADE;
TRUNCATE TABLE document CASCADE;
TRUNCATE TABLE invoice CASCADE;
TRUNCATE TABLE order_detail CASCADE;
TRUNCATE TABLE "order" CASCADE;
TRUNCATE TABLE cash_movement CASCADE;
TRUNCATE TABLE cash CASCADE;
TRUNCATE TABLE carta_products CASCADE;
TRUNCATE TABLE cartas CASCADE;
TRUNCATE TABLE product_images CASCADE;
TRUNCATE TABLE product_variants CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE subcategories CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE table CASCADE;
TRUNCATE TABLE menu_permissions CASCADE;
TRUNCATE TABLE menus CASCADE;
TRUNCATE TABLE role_permissions CASCADE;
TRUNCATE TABLE membership_roles CASCADE;
TRUNCATE TABLE memberships CASCADE;
TRUNCATE TABLE sessions CASCADE;
TRUNCATE TABLE password_resets CASCADE;
TRUNCATE TABLE roles CASCADE;
TRUNCATE TABLE permissions CASCADE;
TRUNCATE TABLE companies CASCADE;
TRUNCATE TABLE users CASCADE;

SET session_replication_role = 'origin';

--
-- PostgreSQL database dump
--

-- Dumped from database version 16.11 (Debian 16.11-1.pgdg13+1)
-- Dumped by pg_dump version 16.11 (Debian 16.11-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.companies (id, name, legal_name, document_number, status, created_at, updated_at, address, phone, email, logo_url) FROM stdin;
1	Yah Solutions	YAH SAC	\N	ACTIVE	2026-06-18 00:08:18.456732	2026-07-24 15:16:15.497197	\N	\N	\N	\N
15	Juguería Sinai	Juguería Sinai S.A.C.	102030102030	ACTIVE	2026-07-24 14:39:31.820096	2026-07-24 15:16:19.940664	av, samaria 325	907430742	jugueriasinai@gmail.com	https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6pCJR2hRKPUh7RWx7gV5iY9YS4K4SzKLZwNWaUbSVRr2zTE6fTrlOYug&s=10
\.


--
-- Data for Name: cartas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cartas (id, name, description, is_active, created_at, updated_at, "companyId") FROM stdin;
1	Carta		t	2026-07-24 19:22:30.915693	2026-07-25 15:56:04.56658	1
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, name, slug, description, "isActive", created_at, updated_at, deleted_at, "companyId") FROM stdin;
31	Jugos Clásicos	jugos-clasicos	Jugos naturales frío	t	2026-08-17 23:33:04.087772	2026-08-17 23:33:04.087772	\N	15
32	Dúos Jugos Mixtos	duos-jugos-mixtos	Combinaciones de dos jugos	t	2026-08-17 23:33:04.314383	2026-08-17 23:33:04.314383	\N	15
33	Batidos	batidos	Batidos y licuados naturales	t	2026-08-17 23:33:04.599776	2026-08-17 23:33:04.599776	\N	15
34	Bebidas Calientes	bebidas-calientes	Bebidas calientes y café	t	2026-08-17 23:33:04.891229	2026-08-17 23:33:04.891229	\N	15
35	Sándwich Clásicos	sandwich-clasicos	Sándwiches preparados	t	2026-08-17 23:33:05.032	2026-08-17 23:33:05.032	\N	15
36	Tríples / Abocados	triples-abocados	Tríples y abocados especiales	t	2026-08-17 23:33:05.343267	2026-08-17 23:33:05.343267	\N	15
37	Acompañantes	acompanantes	Acompañantes y snacks	t	2026-08-17 23:33:05.453	2026-08-17 23:33:05.453	\N	15
38	Combitos	combitos	Combos de desayuno y merienda	t	2026-08-17 23:33:05.561794	2026-08-17 23:33:05.561794	\N	15
39	Ensaladas	ensaladas	Ensaladas frescas	t	2026-08-17 23:33:05.683127	2026-08-17 23:33:05.683127	\N	15
40	Helados	helados	Helados y postres	t	2026-08-17 23:33:05.744986	2026-08-17 23:33:05.744986	\N	15
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, name, slug, description, short_description, is_active, is_featured, price, stock, created_at, updated_at, "categoryId", "companyId", gender, code) FROM stdin;
136	Piña	pina	Piña	Piña	t	f	6.00	999	2026-08-17 23:33:04.153859	2026-08-17 23:33:04.153859	31	15	\N	\N
137	Manzana	manzana	Manzana	Manzana	t	f	6.00	999	2026-08-17 23:33:04.197095	2026-08-17 23:33:04.197095	31	15	\N	\N
138	Melón	melon	Melón	Melón	t	f	6.00	999	2026-08-17 23:33:04.237974	2026-08-17 23:33:04.237974	31	15	\N	\N
139	Papaya	papaya	Papaya	Papaya	t	f	5.00	999	2026-08-17 23:33:04.266129	2026-08-17 23:33:04.266129	31	15	\N	\N
140	Surtido	surtido	Surtido	Surtido	t	f	5.00	999	2026-08-17 23:33:04.288227	2026-08-17 23:33:04.288227	31	15	\N	\N
141	Manzana / Lúcuma	manzana-lucuma	Manzana / Lúcuma	Manzana / Lúcuma	t	f	7.00	999	2026-08-17 23:33:04.331417	2026-08-17 23:33:04.331417	32	15	\N	\N
142	Piña / Naranja	pina-naranja	Piña / Naranja	Piña / Naranja	t	f	10.00	999	2026-08-17 23:33:04.359876	2026-08-17 23:33:04.359876	32	15	\N	\N
143	Maracumango	maracumango	Maracumango	Maracumango	t	f	8.00	999	2026-08-17 23:33:04.387639	2026-08-17 23:33:04.387639	32	15	\N	\N
144	Fresa / Piña	fresa-pina	Fresa / Piña	Fresa / Piña	t	f	9.00	999	2026-08-17 23:33:04.411982	2026-08-17 23:33:04.411982	32	15	\N	\N
145	Maracuyá / Piña	maracuya-pina	Maracuyá / Piña	Maracuyá / Piña	t	f	8.00	999	2026-08-17 23:33:04.433823	2026-08-17 23:33:04.433823	32	15	\N	\N
146	Melón / Papaya	melon-papaya	Melón / Papaya	Melón / Papaya	t	f	7.00	999	2026-08-17 23:33:04.45407	2026-08-17 23:33:04.45407	32	15	\N	\N
147	Manzana / Piña	manzana-pina	Manzana / Piña	Manzana / Piña	t	f	6.00	999	2026-08-17 23:33:04.542413	2026-08-17 23:33:04.542413	32	15	\N	\N
148	Mango / Piña	mango-pina	Mango / Piña	Mango / Piña	t	f	8.00	999	2026-08-17 23:33:04.576238	2026-08-17 23:33:04.576238	32	15	\N	\N
149	Batido Surtido	batido-surtido	Batido Surtido	Batido Surtido	t	f	6.00	999	2026-08-17 23:33:04.628909	2026-08-17 23:33:04.628909	33	15	\N	\N
150	Batido de Fresa	batido-de-fresa	Batido de Fresa	Batido de Fresa	t	f	10.00	999	2026-08-17 23:33:04.648393	2026-08-17 23:33:04.648393	33	15	\N	\N
151	Batido de Lúcuma	batido-de-lucuma	Batido de Lúcuma	Batido de Lúcuma	t	f	12.00	999	2026-08-17 23:33:04.668191	2026-08-17 23:33:04.668191	33	15	\N	\N
152	Batido de Arándano	batido-de-arandano	Batido de Arándano	Batido de Arándano	t	f	14.00	999	2026-08-17 23:33:04.690475	2026-08-17 23:33:04.690475	33	15	\N	\N
153	Batido de Mango	batido-de-mango	Batido de Mango	Batido de Mango	t	f	9.00	999	2026-08-17 23:33:04.71049	2026-08-17 23:33:04.71049	33	15	\N	\N
154	Batido de Plátano	batido-de-platano	Batido de Plátano	Batido de Plátano	t	f	7.00	999	2026-08-17 23:33:04.730735	2026-08-17 23:33:04.730735	33	15	\N	\N
155	Batido Especial	batido-especial	Batido Especial	Batido Especial	t	f	10.00	999	2026-08-17 23:33:04.754717	2026-08-17 23:33:04.754717	33	15	\N	\N
156	Banana Proteica	banana-proteica	Banana Proteica	Banana Proteica	t	f	10.00	999	2026-08-17 23:33:04.77486	2026-08-17 23:33:04.77486	33	15	\N	\N
157	Batido Energético	batido-energetico	Batido Energético	Batido Energético	t	f	9.00	999	2026-08-17 23:33:04.798038	2026-08-17 23:33:04.798038	33	15	\N	\N
158	Fresalú	fresalu	Fresalú	Fresalú	t	f	11.00	999	2026-08-17 23:33:04.821345	2026-08-17 23:33:04.821345	33	15	\N	\N
159	Batido de Durazno	batido-de-durazno	Batido de Durazno	Batido de Durazno	t	f	12.00	999	2026-08-17 23:33:04.851425	2026-08-17 23:33:04.851425	33	15	\N	\N
160	Batido de Papaya	batido-de-papaya	Batido de Papaya	Batido de Papaya	t	f	7.00	999	2026-08-17 23:33:04.874411	2026-08-17 23:33:04.874411	33	15	\N	\N
161	Chocolate caliente	chocolate-caliente	Chocolate caliente	Chocolate caliente	t	f	5.00	999	2026-08-17 23:33:04.905809	2026-08-17 23:33:04.905809	34	15	\N	\N
162	Chocolate / leche	chocolate-leche	Chocolate / leche	Chocolate / leche	t	f	6.00	999	2026-08-17 23:33:04.925306	2026-08-17 23:33:04.925306	34	15	\N	\N
163	Café	cafe	Café	Café	t	f	4.00	999	2026-08-17 23:33:04.94764	2026-08-17 23:33:04.94764	34	15	\N	\N
164	Café con leche	cafe-con-leche	Café con leche	Café con leche	t	f	5.00	999	2026-08-17 23:33:04.967446	2026-08-17 23:33:04.967446	34	15	\N	\N
165	Infusiones (Anís, Manzanilla, Hierba luisa)	infusiones-anis-manzanilla-hierba-luisa	Infusiones (Anís, Manzanilla, Hierba luisa)	Infusiones (Anís, Manzanilla, Hierba luisa)	t	f	3.00	999	2026-08-17 23:33:04.985765	2026-08-17 23:33:04.985765	34	15	\N	\N
166	Milo con leche	milo-con-leche	Milo con leche	Milo con leche	t	f	6.00	999	2026-08-17 23:33:05.008893	2026-08-17 23:33:05.008893	34	15	\N	\N
167	Sándwich de Pollo	sandwich-de-pollo	Sándwich de Pollo	Sándwich de Pollo	t	f	4.00	999	2026-08-17 23:33:05.048134	2026-08-17 23:33:05.048134	35	15	\N	\N
168	Pollo + Palta	pollo-palta	Pollo + Palta	Pollo + Palta	t	f	4.00	999	2026-08-17 23:33:05.073488	2026-08-17 23:33:05.073488	35	15	\N	\N
169	Huevo + Plátano Frito	huevo-platano-frito	Huevo + Plátano Frito	Huevo + Plátano Frito	t	f	4.00	999	2026-08-17 23:33:05.092659	2026-08-17 23:33:05.092659	35	15	\N	\N
170	Chorizo + Papas al Hilo	chorizo-papas-al-hilo	Chorizo + Papas al Hilo	Chorizo + Papas al Hilo	t	f	4.00	999	2026-08-17 23:33:05.110111	2026-08-17 23:33:05.110111	35	15	\N	\N
171	Hot Dog + Papas al Hilo	hot-dog-papas-al-hilo	Hot Dog + Papas al Hilo	Hot Dog + Papas al Hilo	t	f	4.00	999	2026-08-17 23:33:05.136581	2026-08-17 23:33:05.136581	35	15	\N	\N
172	Queso + Plátano	queso-platano	Queso + Plátano	Queso + Plátano	t	f	4.00	999	2026-08-17 23:33:05.155141	2026-08-17 23:33:05.155141	35	15	\N	\N
173	Palta	palta	Palta	Palta	t	f	2.00	999	2026-08-17 23:33:05.175075	2026-08-17 23:33:05.175075	35	15	\N	\N
174	Puro Queso	puro-queso	Puro Queso	Puro Queso	t	f	3.00	999	2026-08-17 23:33:05.20333	2026-08-17 23:33:05.20333	35	15	\N	\N
175	Mermelada	mermelada	Mermelada	Mermelada	t	f	2.00	999	2026-08-17 23:33:05.227473	2026-08-17 23:33:05.227473	35	15	\N	\N
176	Mantequilla	mantequilla	Mantequilla	Mantequilla	t	f	2.00	999	2026-08-17 23:33:05.246778	2026-08-17 23:33:05.246778	35	15	\N	\N
177	Jamón	jamon	Jamón	Jamón	t	f	2.00	999	2026-08-17 23:33:05.266703	2026-08-17 23:33:05.266703	35	15	\N	\N
178	Tortilla de Pollo	tortilla-de-pollo	Tortilla de Pollo	Tortilla de Pollo	t	f	4.00	999	2026-08-17 23:33:05.286616	2026-08-17 23:33:05.286616	35	15	\N	\N
179	Tortilla de Chorizo	tortilla-de-chorizo	Tortilla de Chorizo	Tortilla de Chorizo	t	f	4.00	999	2026-08-17 23:33:05.30467	2026-08-17 23:33:05.30467	35	15	\N	\N
180	Tortilla de Hot Dog	tortilla-de-hot-dog	Tortilla de Hot Dog	Tortilla de Hot Dog	t	f	4.00	999	2026-08-17 23:33:05.323888	2026-08-17 23:33:05.323888	35	15	\N	\N
181	Triple Pobre	triple-pobre	Huevo frito, plátano frito, jamón y queso	Huevo frito, plátano frito, jamón y queso	t	f	12.00	999	2026-08-17 23:33:05.355854	2026-08-17 23:33:05.355854	36	15	\N	\N
182	Triple Hawaiano	triple-hawaiano	Pollo, piña, queso y jamón	Pollo, piña, queso y jamón	t	f	10.00	999	2026-08-17 23:33:05.372697	2026-08-17 23:33:05.372697	36	15	\N	\N
183	Triple Tropical	triple-tropical	Pollo, jamón, queso y durazno	Pollo, jamón, queso y durazno	t	f	10.00	999	2026-08-17 23:33:05.394464	2026-08-17 23:33:05.394464	36	15	\N	\N
184	Triple Clásico	triple-clasico	Pollo, palta y huevo frito	Pollo, palta y huevo frito	t	f	12.00	999	2026-08-17 23:33:05.414007	2026-08-17 23:33:05.414007	36	15	\N	\N
185	Triple Saludable	triple-saludable	Pollo, palta, tomate y huevo sancochado	Pollo, palta, tomate y huevo sancochado	t	f	12.00	999	2026-08-17 23:33:05.434771	2026-08-17 23:33:05.434771	36	15	\N	\N
186	Tequeños Mixtos	tequenos-mixtos	07 unidades - Rellenos de jamón y queso	07 unidades - Rellenos de jamón y queso	t	f	10.00	999	2026-08-17 23:33:05.467012	2026-08-17 23:33:05.467012	37	15	\N	\N
187	Tamalitos	tamalitos	Tamalitos	Tamalitos	t	f	1.50	999	2026-08-17 23:33:05.48597	2026-08-17 23:33:05.48597	37	15	\N	\N
188	Humitas	humitas	Humitas	Humitas	t	f	2.00	999	2026-08-17 23:33:05.505352	2026-08-17 23:33:05.505352	37	15	\N	\N
189	Tostadas con Mantequilla	tostadas-con-mantequilla	04 unidades	04 unidades	t	f	4.00	999	2026-08-17 23:33:05.524241	2026-08-17 23:33:05.524241	37	15	\N	\N
190	Queque	queque	Queque	Queque	t	f	2.00	999	2026-08-17 23:33:05.543544	2026-08-17 23:33:05.543544	37	15	\N	\N
191	Combito 1	combito-1	01 humita, huevo revuelto, plátano frito y una taza de café	01 humita, huevo revuelto, plátano frito y una taza de café	t	f	8.00	999	2026-08-17 23:33:05.579804	2026-08-17 23:33:05.579804	38	15	\N	\N
192	Combito 2	combito-2	01 tamalito, huevo revuelto con jamón y un vaso de papaya	01 tamalito, huevo revuelto con jamón y un vaso de papaya	t	f	8.00	999	2026-08-17 23:33:05.598296	2026-08-17 23:33:05.598296	38	15	\N	\N
193	Combito 3	combito-3	02 tostadas, palta, huevo revuelto y piña	02 tostadas, palta, huevo revuelto y piña	t	f	8.00	999	2026-08-17 23:33:05.621356	2026-08-17 23:33:05.621356	38	15	\N	\N
194	Combito 4	combito-4	05 patacones, cecina, salsa de palta y vaso de maracuyá	05 patacones, cecina, salsa de palta y vaso de maracuyá	t	f	12.00	999	2026-08-17 23:33:05.644069	2026-08-17 23:33:05.644069	38	15	\N	\N
195	Combito 5	combito-5	Plátanos fritos, queso rayado y una taza de milo	Plátanos fritos, queso rayado y una taza de milo	t	f	8.00	999	2026-08-17 23:33:05.664659	2026-08-17 23:33:05.664659	38	15	\N	\N
196	Ensalada Clásica	ensalada-clasica	Ensalada Clásica	Ensalada Clásica	t	f	10.00	999	2026-08-17 23:33:05.698434	2026-08-17 23:33:05.698434	39	15	\N	\N
197	Ensalada Especial	ensalada-especial	Ensalada Especial	Ensalada Especial	t	f	12.00	999	2026-08-17 23:33:05.720266	2026-08-17 23:33:05.720266	39	15	\N	\N
198	01 Bolita de Helado	01-bolita-de-helado	01 Bolita de Helado	01 Bolita de Helado	t	f	3.00	999	2026-08-17 23:33:05.75947	2026-08-17 23:33:05.75947	40	15	\N	\N
199	02 Bolas + Topping	02-bolas-topping	02 Bolas + Topping	02 Bolas + Topping	t	f	7.00	999	2026-08-17 23:33:05.779848	2026-08-17 23:33:05.779848	40	15	\N	\N
200	Banana Split	banana-split	Banana Split	Banana Split	t	f	13.00	999	2026-08-17 23:33:05.803025	2026-08-17 23:33:05.803025	40	15	\N	\N
201	Copa Tropical	copa-tropical	Copa Tropical	Copa Tropical	t	f	12.00	999	2026-08-17 23:33:05.823224	2026-08-17 23:33:05.823224	40	15	\N	\N
202	Bola adicional de helado	bola-adicional-de-helado	Bola adicional de helado	Bola adicional de helado	t	f	2.00	999	2026-08-17 23:33:05.845266	2026-08-17 23:33:05.845266	40	15	\N	\N
\.


--
-- Data for Name: carta_products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.carta_products (carta_id, product_id) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, first_name, last_name, phone, is_active, created_at, updated_at, deleted_at) FROM stdin;
1	superadmin@yah.com	admin	Samuel	Admin	\N	t	2026-06-18 00:08:18.465403	2026-06-18 00:08:18.465403	\N
14	jugueriasinai@gmail.com	admin123	Admin	\N	\N	t	2026-07-24 14:39:31.820096	2026-07-24 14:39:31.820096	\N
\.


--
-- Data for Name: cash; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cash (id, fecha_apertura, fecha_cierre, monto_apertura, monto_cierre, "userId", "companyId") FROM stdin;
7	2026-07-25 15:48:57.147309	\N	100.00	\N	14	15
\.


--
-- Data for Name: cash_movement; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cash_movement (id, type, monto, descripcion, fecha, "cashId") FROM stdin;
\.


--
-- Data for Name: client; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.client (id, nombre, type_document, number_document) FROM stdin;
\.


--
-- Data for Name: table; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."table" (id, number, state, capacity, "isActive", "companyId") FROM stdin;
21	Mesa 1	available	4	t	15
\.


--
-- Data for Name: order; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."order" (id, state, fecha, type, "tableId", "userId", "clientId", total, "companyId", "clientName") FROM stdin;
89	ABIERTO	2026-08-17 23:50:41.429167	RECOGER	\N	14	\N	26	15	\N
90	ABIERTO	2026-08-17 23:51:40.175115	RECOGER	\N	14	\N	6	15	\N
91	ABIERTO	2026-08-17 23:54:03.819417	RECOGER	\N	14	\N	6	15	\N
\.


--
-- Data for Name: document; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.document (id, type, "documentNumber", "clientName", "pdfUrl", "createdAt", "orderId") FROM stdin;
\.


--
-- Data for Name: invoice; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invoice (id, type, serie, number, total, state_sunat, date, "clientId") FROM stdin;
\.


--
-- Data for Name: memberships; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.memberships (id, user_id, company_id, status, is_owner, created_at, updated_at) FROM stdin;
1	1	1	ACTIVE	f	2026-06-18 00:08:18.484817	2026-06-18 00:08:18.484817
16	14	15	ACTIVE	f	2026-07-24 14:39:31.820096	2026-07-24 14:39:31.820096
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.roles (id, company_id, name, description, is_system, created_at) FROM stdin;
1	1	SaaS Super Admin	Administrador global	f	2026-06-18 00:08:18.504825
18	15	Tenant Admin	Dueño de sucursal	t	2026-07-24 14:39:31.820096
\.


--
-- Data for Name: membership_roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.membership_roles (id, membership_id, role_id, created_at) FROM stdin;
19	1	1	2026-06-18 00:08:18.729901
27	16	18	2026-07-24 14:39:31.820096
\.


--
-- Data for Name: menus; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.menus (id, label, icon, path, parent_id, company_id, "order", is_active, created_at, updated_at, type) FROM stdin;
129	Dashboard	layout-dashboard	/admin/pos-dashboard	\N	15	1	t	2026-07-25 16:42:32.573326	2026-07-25 16:42:32.573326	menu
130	PUNTO DE VENTA	shopping-cart	\N	\N	15	2	t	2026-07-25 16:42:32.575784	2026-07-25 16:42:32.575784	submenu
131	Caja	\N	/admin/pos-caja	130	15	1	t	2026-07-25 16:42:32.578099	2026-07-25 16:42:32.578099	menu
132	Facturación	\N	/admin/pos-facturacion	130	15	2	t	2026-07-25 16:42:32.580093	2026-07-25 16:42:32.580093	menu
133	Órdenes	\N	/admin/pos-historial	130	15	3	t	2026-07-25 16:42:32.582907	2026-07-25 16:42:32.582907	menu
134	Cocina	\N	/admin/pos-cocina	130	15	4	t	2026-07-25 16:42:32.584979	2026-07-25 16:42:32.584979	menu
135	Nuevo Pedido	\N	/admin/pos-pedidos	130	15	5	t	2026-07-25 16:42:32.587061	2026-07-25 16:42:32.587061	menu
136	Mesas	\N	/admin/pos-mesas	130	15	6	t	2026-07-25 16:42:32.58945	2026-07-25 16:42:32.58945	menu
137	CATÁLOGO	book-open	\N	\N	15	3	t	2026-07-25 16:42:32.591711	2026-07-25 16:42:32.591711	submenu
138	Cartas	\N	/admin/productos	137	15	1	t	2026-07-25 16:42:32.594084	2026-07-25 16:42:32.594084	menu
139	Productos	\N	/admin/catalogo	137	15	2	t	2026-07-25 16:42:32.596239	2026-07-25 16:42:32.596239	menu
140	CONFIGURACIÓN	settings	\N	\N	15	4	t	2026-07-25 16:42:32.59878	2026-07-25 16:42:32.59878	submenu
141	Roles	\N	/admin/roles	140	15	1	t	2026-07-25 16:42:32.601254	2026-07-25 16:42:32.601254	menu
142	Usuarios	\N	/admin/usuario	140	15	2	t	2026-07-25 16:42:32.603433	2026-07-25 16:42:32.603433	menu
143	SUPER ADMIN	\N	\N	\N	1	1	t	2026-07-25 17:18:38.117982	2026-07-25 17:18:38.117982	submenu
144	Super Dashboard	\N	/admin/super-dashboard	143	1	1	t	2026-07-25 17:18:38.12334	2026-07-25 17:18:38.12334	menu
145	Empresas	\N	/admin/aplicaciones	143	1	2	t	2026-07-25 17:18:38.125799	2026-07-25 17:18:38.125799	menu
146	Roles Globales	\N	/admin/roles	143	1	3	t	2026-07-25 17:18:38.128067	2026-07-25 17:18:38.128067	menu
147	Usuarios Globales	\N	/admin/usuario	143	1	4	t	2026-07-25 17:18:38.130683	2026-07-25 17:18:38.130683	menu
\.


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.permissions (id, name, code, description, created_at) FROM stdin;
79	Ver Empresas	companies.view	Ver todas las empresas	2026-06-18 00:08:18.442116
80	Gestionar Empresas	companies.manage	Crear, editar, deshabilitar	2026-06-18 00:08:18.442116
81	Super Admin	system.admin	Acceso total	2026-06-18 00:08:18.442116
82	Ver Dashboard	dashboard.view	Ver métricas y dashboard	2026-06-18 00:08:18.442116
83	Caja	pos.caja	Abrir, cerrar, cobrar	2026-06-18 00:08:18.442116
84	Mesas	pos.mesas	Atender mesas, comandas	2026-06-18 00:08:18.442116
85	Ver Catálogo	inventory.view	Ver productos	2026-06-18 00:08:18.442116
86	Gestionar Catálogo	inventory.manage	Crear productos, categorías	2026-06-18 00:08:18.442116
87	Gestionar Usuarios	users.manage	Administrar personal	2026-06-18 00:08:18.442116
88	Gestionar Roles	roles.manage	Administrar roles	2026-06-18 00:08:18.442116
89	Pedidos	pos.pedidos	Gestionar pedidos (delivery, recojo)	2026-06-23 18:59:21.047906
90	Cocina	pos.cocina	Pantalla de preparación	2026-06-23 18:59:21.066865
91	Historial	pos.historial	Ver historial de ventas	2026-07-16 07:30:06.178433
92	Facturación	pos.facturacion	Gestionar facturación electrónica	2026-07-16 07:30:06.224378
93	Reportes	pos.reportes	Ver reportes del POS	2026-07-16 07:30:06.228364
94	Productos	inventory.productos	Gestionar productos	2026-07-16 07:30:06.24557
95	Categorías	inventory.categorias	Gestionar categorías	2026-07-16 07:30:06.260723
96	Clientes	inventory.clientes	Gestionar clientes	2026-07-16 07:30:06.27454
\.


--
-- Data for Name: menu_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.menu_permissions (id, menu_id, permission_id, created_at) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.migrations (id, "timestamp", name) FROM stdin;
1	1768788525837	InitSchema1768788525837
2	1768790590097	InitSchema1768790590097
3	1768790869048	InitSchema1768790869048
4	1768791073035	InitSchema1768791073035
5	1768791173139	InitSchema1768791173139
6	1769293434076	InitSchema1769293434076
7	1769293661647	InitSchema1769293661647
8	1769293806737	InitSchema1769293806737
9	1775105483730	InitSchema1775105483730
10	1775164577034	InitSchema1775164577034
11	1775236247030	InitSchema1775236247030
12	1775857179959	InitSchema1775857179959
13	1775863709590	InitSchema1775863709590
14	1776044389637	InitSchema1776044389637
15	1776044737055	InitSchema1776044737055
16	1777074049230	InitSchema1777074049230
17	1778300863325	InitSchema1778300863325
18	1778303924439	InitSchema1778303924439
19	1779473142490	InitSchema1779473142490
20	1779477128521	InitSchema1779477128521
22	1779936587280	InitSchema1779936587280
23	1782069666806	AddCompanyToOrder1782069666806
24	1782409625693	InitSchema1782409625693
25	1782409733757	AddBillingWhatsapp1782409733757
26	1782753690099	AddClientName1782753690099
27	1782756654758	AddCompanyFields1782756654758
28	1784923156175	InitSchema1784923156175
29	1784936375230	CartaEntity1784936375230
30	1787100000000	SlugUniquePerCompany1787100000000
\.


--
-- Data for Name: order_detail; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_detail (id, quantity, unit_price, subtotal, "orderId", "productId", state, created_at) FROM stdin;
197	1	10	10	89	182	PENDIENTE	2026-08-17 23:50:41.46968
198	2	8	16	89	143	PENDIENTE	2026-08-17 23:50:41.485319
199	1	6	6	90	137	PENDIENTE	2026-08-17 23:51:40.190564
200	1	6	6	91	136	PENDIENTE	2026-08-17 23:54:03.838637
\.


--
-- Data for Name: password_resets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.password_resets (id, user_id, expires_at, created_at, token_hash, used_at) FROM stdin;
\.


--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment (id, method, amount, "orderId") FROM stdin;
\.


--
-- Data for Name: product_images; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_images (id, url, "isMain", "productId") FROM stdin;
\.


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_variants (id, name, sku, price, stock, attributes, "productId") FROM stdin;
\.


--
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.role_permissions (id, role_id, permission_id, created_at) FROM stdin;
126	1	79	2026-06-18 00:08:18.633718
127	1	80	2026-06-18 00:08:18.637407
128	1	81	2026-06-18 00:08:18.642881
129	1	82	2026-06-18 00:08:18.646247
130	1	83	2026-06-18 00:08:18.648975
131	1	84	2026-06-18 00:08:18.652933
132	1	85	2026-06-18 00:08:18.658393
133	1	86	2026-06-18 00:08:18.663011
134	1	87	2026-06-18 00:08:18.667007
135	1	88	2026-06-18 00:08:18.671651
222	18	82	2026-07-24 14:39:31.820096
223	18	83	2026-07-24 14:39:31.820096
224	18	84	2026-07-24 14:39:31.820096
225	18	85	2026-07-24 14:39:31.820096
226	18	86	2026-07-24 14:39:31.820096
227	18	87	2026-07-24 14:39:31.820096
228	18	88	2026-07-24 14:39:31.820096
229	18	89	2026-07-24 14:39:31.820096
230	18	90	2026-07-24 14:39:31.820096
231	18	91	2026-07-24 14:39:31.820096
232	18	92	2026-07-24 14:39:31.820096
233	18	93	2026-07-24 14:39:31.820096
234	18	94	2026-07-24 14:39:31.820096
235	18	95	2026-07-24 14:39:31.820096
236	18	96	2026-07-24 14:39:31.820096
160	1	89	2026-06-23 18:59:21.063764
162	1	90	2026-06-23 18:59:21.071765
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, user_id, company_id, refresh_token_hash, revoked_at, expires_at, ip_address, user_agent, created_at) FROM stdin;
336	14	15	$2b$10$W9UqxxFvgHzEtF5a5E5oUePfyvsGU76f4GQLGeW4LABx72y2rlxHW	\N	2026-07-25 14:48:03.966	\N	\N	2026-07-24 14:48:03.9734
340	1	1	$2b$10$vRIIUJVBDQMygFXOouHrGufn826pf2.XfLmH1M5S4Dp8bzUzQjx3G	\N	2026-07-26 17:11:24.838	\N	\N	2026-07-25 17:11:24.847732
102	1	1	$2b$10$/EQefked2K0TIL2Briitue5zrS3ttDOi69P6r8qK1WqIg7Qt20Gpm	\N	2026-07-21 13:47:29.118	\N	\N	2026-06-21 13:47:29.121299
344	1	15	$2b$10$O0Tat0gbdzdQB2ONuwN3meOXmXmuJG34MvQUxOssivLezZoht.4ja	\N	2026-07-26 22:33:48.279	\N	\N	2026-07-25 22:33:48.282605
104	1	1	$2b$10$dQj.35buwUiPJjVSD81auePPPqK/T2H6zrVqcsEAnF13n/865oUhK	\N	2026-07-21 14:06:37.014	\N	\N	2026-06-21 14:06:37.019781
105	1	1	$2b$10$LdzglAoCZu5o2/qiZ1nXIuf1LdN989QpDuioss3UAF5bPuFueLXaG	\N	2026-07-21 14:09:17.157	\N	\N	2026-06-21 14:09:17.166658
107	1	1	$2b$10$PvbQMGTrh.hx1SeqNIQYcOPea8pbIlRgsgeJEM7vwEIqCVBUzEym6	\N	2026-07-21 14:29:46.788	\N	\N	2026-06-21 14:29:46.791856
109	1	1	$2b$10$9H/hOxo3UU5zlWgbisUKX.bH7Xu2JI/JuMQh.nW1SWtoySbIKTs52	\N	2026-07-21 14:35:59.039	\N	\N	2026-06-21 14:35:59.041428
111	1	1	$2b$10$gl9AtDPdD7LVZG.WWzh6uuPjGyiHNrhUuz15ud7o9zt7WsP3rrlae	\N	2026-07-21 14:37:07.931	\N	\N	2026-06-21 14:37:07.932826
113	1	1	$2b$10$Us3YTui38kcS6DVmab3R3uEK5TSryinqYMgouE4ePXSQAgTnxE1Ma	\N	2026-07-21 14:37:19.445	\N	\N	2026-06-21 14:37:19.446008
115	1	1	$2b$10$TxbkE6VSDa2GMD5rD66pXOy3PQmZ8bkFzeMZFnzCYNFsov1WKNHnS	\N	2026-07-21 14:43:01.744	\N	\N	2026-06-21 14:43:01.74972
118	1	1	$2b$10$LfwLh/iwzPN3eHh0gj0wYuQkXsJ2Voai6A/jftQM6CTV.BUfqpoo.	\N	2026-07-21 14:44:05.205	\N	\N	2026-06-21 14:44:05.207133
125	1	1	$2b$10$XEtFNG.3jtEI1u1P9tQCl.UnX9HkTMMpC0U.0mf9ZuuAe0HVDNI2a	\N	2026-07-21 15:17:43.478	\N	\N	2026-06-21 15:17:43.481374
130	1	1	$2b$10$x108jozP.4GmMrrLkOzuTO.Opiiz5BjtESNbI/Pb3X.NjalYp.nsa	\N	2026-07-21 15:17:53.032	\N	\N	2026-06-21 15:17:53.032974
133	1	1	$2b$10$Ri7gyUWYGOEEWcFMsW.4/OcV4wbrSvrjj.X8m67h.nPC1r.w/ygqi	\N	2026-07-22 18:58:18.729	\N	\N	2026-06-22 18:58:18.732399
137	1	1	$2b$10$btnSyHIwfd0wP8w3L4tNluNLxCs7tYdnFYVLTElBC32ThNJJcj8mC	\N	2026-07-22 19:43:01.497	\N	\N	2026-06-22 19:43:01.499713
143	1	1	$2b$10$uPLqGk4tvsScT7S86Ap8Y.7XmDwirglVwvIHDInZGmSuFpXanEU1a	\N	2026-07-23 17:53:44.941	\N	\N	2026-06-23 17:53:44.943303
146	1	1	$2b$10$vQ9K8I9wKptm6f0uqQeORuEEv/0OoOviDqKXryB5ElMvkfG0/ECm.	\N	2026-07-23 17:53:52.318	\N	\N	2026-06-23 17:53:52.315573
149	1	1	$2b$10$8Fjgv3WQU24n7NqW5VVgU.M63xizePKQMj3oyE5pnZ/ZSbw7UzOfu	\N	2026-07-23 17:55:43.235	\N	\N	2026-06-23 17:55:43.235111
151	1	1	$2b$10$ElpwqJjoSceAWnrC7isRkejM.S.rK5ogGm/GXTpEr/WwALRlHjTca	\N	2026-07-23 17:57:04.666	\N	\N	2026-06-23 17:57:04.671267
153	1	1	$2b$10$GSBbQoA92FaVkGvTysehDumEViA44Qpv9Ej4ufODy/M3BLgWc6OGS	\N	2026-07-23 17:57:10.36	\N	\N	2026-06-23 17:57:10.36101
155	1	1	$2b$10$wlU6J597ClPqozeO4W2sgOBOKGQzTGgVsbV57u.Zm9ywvxVDLSUMW	\N	2026-07-23 17:58:32.119	\N	\N	2026-06-23 17:58:32.112301
159	1	1	$2b$10$7M.xit70Fb6th3GTJiv3qOgXgLNUNoKH6uElvFkOFC3pRlazYXJfS	\N	2026-07-23 17:59:32.1	\N	\N	2026-06-23 17:59:32.093866
161	1	1	$2b$10$epC/KWQaQ5DHACG.ZXzZAub0eJzRlAWIvpSXBQKAKQQ8z2E5upFO6	\N	2026-07-23 18:00:53.851	\N	\N	2026-06-23 18:00:53.852106
337	14	15	$2b$10$BxrOG/oz0ylqceWPRvATLu9mcnsre5FMEmUFy7YrBpw.QG9yeir76	\N	2026-07-26 15:25:27.03	\N	\N	2026-07-25 15:25:27.034606
341	14	15	$2b$10$sYfkrHisaDnODKGAWB0vyO5OaU/eZ6NVoZu6K5F.rFnUCGNPgo9Z6	\N	2026-07-26 17:13:13.762	\N	\N	2026-07-25 17:13:13.764
164	1	1	$2b$10$tyD9I0vYURmUbfnaNLhAgea94ib2ywclNRXGZ6VRdmYhHO5S38i2m	\N	2026-07-23 18:00:58.982	\N	\N	2026-06-23 18:00:58.98238
166	1	1	$2b$10$ZBxbmOVFTCk1x7MJgKi84.IF.el4llwOlcs9DXm.96bUrZS4fswp6	\N	2026-07-23 18:08:00.619	\N	\N	2026-06-23 18:08:00.619611
168	1	1	$2b$10$TtTJ/KoMz6fZpznbee5FVu1JFskokej7uSEVbu7I0FWC6V6LXuBrC	\N	2026-07-23 18:08:03.672	\N	\N	2026-06-23 18:08:03.670117
170	1	1	$2b$10$OEYqzTglkMXttmCgNG9Y0OqnCEeicRVA5rufpblN97r.2e.XTBlWy	\N	2026-07-23 18:08:08.88	\N	\N	2026-06-23 18:08:08.877772
173	1	1	$2b$10$o1ykFeSRX2BWfnFv2ZUr7Ouzr4JAOHBTtC8t/MSPAIU4bnnT.dazK	\N	2026-07-23 18:11:19.444	\N	\N	2026-06-23 18:11:19.44724
176	1	1	$2b$10$GRk944Cp745NVpy3z9/KQ.RpKQ/xNDUeBcpi4vtQBo0L6TsO460Qe	\N	2026-07-23 18:18:05.782	\N	\N	2026-06-23 18:18:05.781296
179	1	1	$2b$10$IgVJSmWZ897SybD19B.PG.hyx2FTWwsFxDyUmsQup9mP3GHXaDjOG	\N	2026-06-24 19:04:42.724	\N	\N	2026-06-23 19:04:42.721549
185	1	1	$2b$10$IhzSZRy0.RhivsMIF/sdjOeqLBzr9lVLjlpqEhycv6wPkKk8.QWza	\N	2026-06-24 19:28:30.687	\N	\N	2026-06-23 19:28:30.696586
187	1	1	$2b$10$wNOWmznA4rVyGyDZjuw6aeWrPfBoUzvXRE5oMTRiEv0TTbVp/td0a	\N	2026-06-24 19:29:51.362	\N	\N	2026-06-23 19:29:51.365308
188	1	1	$2b$10$AoMWMrzvw3u.YCe37i5N4OzZx1USXaUEoDaJ2m9/u.i0Id0gVs19C	\N	2026-06-24 19:30:08.013	\N	\N	2026-06-23 19:30:08.015533
191	1	1	$2b$10$bfWjLKgQXL6m0AoN42pKH.3PK7IqTJpkdTLGFOjOdPBqEK44ZRoc6	\N	2026-06-24 19:34:30.68	\N	\N	2026-06-23 19:34:30.68072
196	1	1	$2b$10$3DHjnqGhZQBBtGqmTt7UGuyAS43uoglCrRkIRoICg3iAaC0sZ/CY2	\N	2026-06-25 14:11:37.662	\N	\N	2026-06-24 14:11:37.664325
204	1	1	$2b$10$0Z24DI47i85LN2jJvngR5O8K7gSyMWCMyYOtb/K2IEuwQHzZKrRqW	\N	2026-06-30 11:54:25.795	\N	\N	2026-06-29 11:54:25.805346
206	1	1	$2b$10$TDoMeimGzcICwysu8bnc6.zKqWye.BS6t43yuyltJvnF8LJkxPUUq	\N	2026-06-30 12:36:13.116	\N	\N	2026-06-29 12:36:13.138142
209	1	1	$2b$10$o3kNjUiRyd3.Om/ZefEvU.H1OzlkF80zUWDPm8JD3pf3G1eFnaKey	\N	2026-06-30 12:45:04.265	\N	\N	2026-06-29 12:45:04.272544
211	1	1	$2b$10$qGsoh/2RBkOwYnuZzTtx8eG6I6i2ArFLE2YGF.eh31gs8aPcbqLd2	\N	2026-06-30 12:49:21.153	\N	\N	2026-06-29 12:49:21.157794
213	1	1	$2b$10$LrLehTwuKuNyjySqfNFUG.0h5nDRVvF.lhbk4T81OeqBwwRweUtjO	\N	2026-06-30 13:14:35.156	\N	\N	2026-06-29 13:14:35.167229
216	1	1	$2b$10$LyOwEQVK/WsVc1vzk2Dbsud.EmenkrOcZRWC0xRuUqJ3ExfXYtQT6	\N	2026-06-30 13:49:41.183	\N	\N	2026-06-29 13:49:41.190359
219	1	1	$2b$10$WF8l/RLCJ28qD18BNYRWtOFzbP2r/W6qsEAn5mTTes49V0gbcfEhu	\N	2026-06-30 21:21:58.654	\N	\N	2026-06-29 21:21:58.654631
221	1	1	$2b$10$tcP/P6afwa2XOsm3e6bmkOuFSQOH2Uugsn/htPET7WfClga7A/OL6	\N	2026-06-30 21:29:45.38	\N	\N	2026-06-29 21:29:45.382075
338	1	1	$2b$10$gVF1X7ZnIL4srIrGZZK8ZuY4a3LMbGTyfR6tbVuQLYaM/RAz3W.Nu	\N	2026-07-26 16:32:05.229	\N	\N	2026-07-25 16:32:05.233959
223	1	1	$2b$10$wD5nVmt2IDTJs94ycIa.cO4oubP49ebxc24KmJUwHpDMVWtxxrxdG	\N	2026-06-30 21:30:23.167	\N	\N	2026-06-29 21:30:23.167314
342	1	1	$2b$10$191H2RINlEZBzD3CCsijkOnFDVpr6la8ARTwJAKb3hGZPDwhQ.c.i	\N	2026-07-26 17:25:56.152	\N	\N	2026-07-25 17:25:56.152016
225	1	1	$2b$10$VhvaKkRe9DqUpuqrmtF1FOM8rTNis56kiNB19iCMSJS5jynwOJl4m	\N	2026-07-01 16:38:33.247	\N	\N	2026-06-30 16:38:33.252538
228	1	1	$2b$10$O9n6j/ib2t9Egofad2WmCu2i.ZmXfDV9kj10qrqQiOfVQecTseY72	\N	2026-07-01 16:51:53.485	\N	\N	2026-06-30 16:51:53.488084
232	1	1	$2b$10$THmCjCF8xodOKkN6A0/.cukRZOMQY5q2NibaaHH52eeAe3bgx5.XS	\N	2026-07-01 16:53:39.784	\N	\N	2026-06-30 16:53:39.78562
236	1	1	$2b$10$us0kZEhnouZGswoQlm61K.UGwQotP6v5yFPB3XjZjox/U.M.YEKhC	\N	2026-07-01 16:53:49.363	\N	\N	2026-06-30 16:53:49.365994
240	1	1	$2b$10$CTUc5Y2ylfSndDGll1/CK.YHPbjxn9nWUtDqk3RHC1BNtOzDQmgGC	\N	2026-07-01 16:59:17.021	\N	\N	2026-06-30 16:59:17.021953
243	1	1	$2b$10$jYGkxJYFW6btSugbKbAPyOumU1.tSA0hnaBv13KTkvQoLIVZD4/fS	\N	2026-07-01 17:10:05.93	\N	\N	2026-06-30 17:10:05.935242
249	1	1	$2b$10$cIulFf1hQEpNcWSKkZ4oqexPUhVlaTrg2g9bpkTjp4F2SjkG1V6De	\N	2026-07-16 20:23:24.591	\N	\N	2026-07-15 20:23:24.594368
252	1	1	$2b$10$S8.GRzTYwM7zV54669/Bz.G7OaBPM16hX6vKN3JTdR2D2HxodNuzC	\N	2026-07-16 20:35:27.5	\N	\N	2026-07-15 20:35:27.496024
266	1	1	$2b$10$UJ1HfvHKsrwf2K3vISggFe/VHeg1awWAbJnRdAAAvd3pnKxJcsKge	\N	2026-07-16 20:43:01.776	\N	\N	2026-07-15 20:43:01.777845
268	1	1	$2b$10$usfcUda5zhycWGNguJN8teKVsv94c6AzMS7FYSMXxMwPIyLu2iSgi	\N	2026-07-16 20:43:30.42	\N	\N	2026-07-15 20:43:30.421623
274	1	1	$2b$10$o59pckRtlvQQmI1N4HVT.eeKcApHB0WFXB07ojBtcWtWPXFEf16Jy	\N	2026-07-16 20:48:02.201	\N	\N	2026-07-15 20:48:02.202814
276	1	1	$2b$10$Gmaw2OTi6XxL5njWJEqBUev6uMlH6A9TdxwxX1uFGc9BUo8S1McbK	\N	2026-07-16 20:59:27.181	\N	\N	2026-07-15 20:59:27.192839
279	1	\N	$2b$10$0Pux/fBEZ57sQnQe6AZfwuRZ4qMkVIo0DgZCDcjUuTcUzK/6.Av3u	\N	2026-07-16 21:11:44.502	\N	\N	2026-07-15 21:11:44.507944
280	1	\N	$2b$10$JEpbYzpWFqd95OBAqU2z1.R78tc3f12Zxgx71zqwzrO9pcfmDfpz.	\N	2026-07-16 21:12:29.022	\N	\N	2026-07-15 21:12:29.022793
282	1	\N	$2b$10$Ev.twY5G2xv2/EldWQounuoshjox2DJJuXbAzcm6bHqQ0ULj5sXji	\N	2026-07-16 21:13:06.309	\N	\N	2026-07-15 21:13:06.312214
283	1	\N	$2b$10$PvG8q2NHYFhrrz6E6brRdOYj.kCiJVxSpI4o/CxYF.aPkfCbCOuWe	\N	2026-07-16 21:13:24.531	\N	\N	2026-07-15 21:13:24.532366
339	1	15	$2b$10$8bl9BRgCi8uY/0Ouw0.H/eWs9MT//W174Bt04o2LwSBgW6bUz3Nhi	\N	2026-07-26 16:33:54.685	\N	\N	2026-07-25 16:33:54.689288
285	1	\N	$2b$10$8boR8Nj4.ePoWQVTVmVzQ.UTQ5OBddCUjbbOk/JRQOovkGEZRm.RO	\N	2026-07-16 21:13:42.952	\N	\N	2026-07-15 21:13:42.956118
343	1	1	$2b$10$r6IRW/kCRdvqgfPqm.QHWuONu217tqFzhDynI8VIUk2ssAGkr2/Z.	\N	2026-07-26 17:29:16.88	\N	\N	2026-07-25 17:29:16.887026
287	1	\N	$2b$10$gArGv8UpYBbd7azQaah1z.gRKoDVnZIDS0CU1exraSj53fKniAbCi	\N	2026-07-16 21:15:03.449	\N	\N	2026-07-15 21:15:03.45096
289	1	1	$2b$10$tnYFWsrtURSGmzbJSXlqgOL922SInWLBIzn/j7eBY7rEDw.vQ91nO	\N	2026-07-16 21:15:54.062	\N	\N	2026-07-15 21:15:54.062394
291	1	1	$2b$10$eOSgNyCp.piU769.CaUINOAEzCfUyCFC6GkctXw3vjgRp9zEtNO9a	\N	2026-07-16 21:23:24.498	\N	\N	2026-07-15 21:23:24.503358
295	1	1	$2b$10$UG3wQR6fqft40uFHPTjEJ.aCnyKb32o/3mOvSV2wcoUXHMweyOKtK	\N	2026-07-16 22:08:14.904	\N	\N	2026-07-15 22:08:14.908203
303	1	1	$2b$10$.DBJilDKvMKLSQQmz71tZ.OE75.YhqtO9N2zlGu4Io12sx1gPxYLi	\N	2026-07-17 07:32:17.547	\N	\N	2026-07-16 07:32:17.549137
309	1	1	$2b$10$dcjkRXNq9TO6MzcSzmPfi.uZCgQuy0wEQBhHIFpS.5ANVvOuCn1by	\N	2026-07-17 07:42:24.44	\N	\N	2026-07-16 07:42:24.447856
311	1	1	$2b$10$Kb21A758FT6jOckktJXltuMo30b9XbAYkRVr3SBruicqkHahzljSG	\N	2026-07-17 07:54:56.916	\N	\N	2026-07-16 07:54:56.917329
313	1	1	$2b$10$idJ.vQmefh7XxW7.6BE3ku.e3eII6qtyDkgNeP53HX4dL0ZheO9vS	\N	2026-07-17 09:47:08.065	\N	\N	2026-07-16 09:47:08.077473
317	1	1	$2b$10$uJ4ph0Xuah8qCaZZp0d.eeQo6kfyxMkuA1LIdLBL2ZMSpfDIEXkZC	\N	2026-07-24 17:44:28.539	\N	\N	2026-07-23 17:44:28.538652
320	1	1	$2b$10$8deEDzLpGhBHAdsVZMOq/ObtH2cpoShF5b4Y4/8y8UIDvhh2y76dC	\N	2026-07-25 09:39:47.237	\N	\N	2026-07-24 09:39:47.245382
324	1	1	$2b$10$xDXUeT2fzYPn2Vej3dQQHu28x1hCTKlFeXMoN4Vs8UQ5eVLKE6dEi	\N	2026-07-25 10:10:20.609	\N	\N	2026-07-24 10:10:20.607254
326	1	1	$2b$10$waHBjU1p6xT.OGA9xVlcTeheDDRTvP62ryOFOen.5b6T1GkOnkRUW	\N	2026-07-25 10:29:21.009	\N	\N	2026-07-24 10:29:21.010874
327	1	1	$2b$10$3G7h2YX/SYZHxenE.utfkul5Jf46WIO1VRj7M4eQ9oMOrwT3dBfGm	\N	2026-07-25 10:45:15.757	\N	\N	2026-07-24 10:45:15.760754
329	1	1	$2b$10$SFWKff0Qx9QV2Mfac21i/epAz2oay2B37YxwH2iCXj7Tl91oWht2u	\N	2026-07-25 10:49:15.133	\N	\N	2026-07-24 10:49:15.135054
332	1	1	$2b$10$o5clPfnQRhsB8eT5VIsg.e/TLgZvfCB95K8kKB9TNPxKhAzcLiRIy	\N	2026-07-25 11:11:22.207	\N	\N	2026-07-24 11:11:22.20763
345	1	1	$2b$10$F5NdH7qqCzuII4/Ixp9bcOfHMKCsmmaoQ6VM24k525NQwcMCmYl8S	\N	2026-08-18 22:05:31.855	\N	\N	2026-08-17 22:05:31.882277
346	1	1	$2b$10$d4U2U9fiwkuT5h/eXlQ/Q.acDM.BRbKL9gU/fOUVdQXSd/BTqCbQO	\N	2026-08-18 22:51:45.191	\N	\N	2026-08-17 22:51:45.200197
347	1	15	$2b$10$IOfXJEXMNBYHOBsKf/HiS.zArZVA8fd62h5YSqb9xEGlhMZJ0TVoi	\N	2026-08-18 22:51:51.834	\N	\N	2026-08-17 22:51:51.838408
348	14	15	$2b$10$5r9OvaQ0.NnlCMZjTvxHTetFEtUNsaK3iUgapM97rjI.YRZLaChRW	\N	2026-08-18 23:39:05.638	\N	\N	2026-08-17 23:39:05.64053
349	14	15	$2b$10$RdeTirQ8y6KAc50I6StVCu2UMv08kuX51RjATfwWfjybNYB79Brdm	\N	2026-08-20 12:54:56.116	\N	\N	2026-08-19 12:54:56.132558
\.


--
-- Data for Name: subcategories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subcategories (id, name, slug, description, is_active, created_at, updated_at, deleted_at, "categoryId") FROM stdin;
\.


--
-- Data for Name: whatsapp_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.whatsapp_log (id, phone, status, "sentAt", "orderId") FROM stdin;
\.


--
-- Name: cartas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cartas_id_seq', 1, true);


--
-- Name: cash_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cash_id_seq', 7, true);


--
-- Name: cash_movement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cash_movement_id_seq', 2, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 40, true);


--
-- Name: client_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.client_id_seq', 1, false);


--
-- Name: companies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.companies_id_seq', 47, true);


--
-- Name: document_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.document_id_seq', 15, true);


--
-- Name: invoice_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.invoice_id_seq', 1, false);


--
-- Name: membership_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.membership_roles_id_seq', 59, true);


--
-- Name: memberships_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.memberships_id_seq', 48, true);


--
-- Name: menu_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.menu_permissions_id_seq', 123, true);


--
-- Name: menus_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.menus_id_seq', 147, true);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.migrations_id_seq', 30, true);


--
-- Name: order_detail_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_detail_id_seq', 200, true);


--
-- Name: order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_id_seq', 91, true);


--
-- Name: password_resets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.password_resets_id_seq', 1, false);


--
-- Name: payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_id_seq', 48, true);


--
-- Name: permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.permissions_id_seq', 96, true);


--
-- Name: product_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_images_id_seq', 101, true);


--
-- Name: product_variants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_variants_id_seq', 4, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 202, true);


--
-- Name: role_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.role_permissions_id_seq', 254, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_id_seq', 50, true);


--
-- Name: sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sessions_id_seq', 349, true);


--
-- Name: subcategories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subcategories_id_seq', 2, true);


--
-- Name: table_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.table_id_seq', 21, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 46, true);


--
-- Name: whatsapp_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.whatsapp_log_id_seq', 12, true);


--
-- PostgreSQL database dump complete
--

\unrestrict MYnLjUzVfuUZBI5jPbSU8A0iQQNr6oTvnT9AP8deysREG2qkaPjuXZUV1zoN2eH

