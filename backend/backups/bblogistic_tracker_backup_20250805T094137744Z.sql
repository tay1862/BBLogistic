--
-- PostgreSQL database dump
--

-- Dumped from database version 14.17 (Homebrew)
-- Dumped by pg_dump version 15.13 (Homebrew)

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: aphilack
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO aphilack;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: parcel_history; Type: TABLE; Schema: public; Owner: bblogistic_user
--

CREATE TABLE public.parcel_history (
    id integer NOT NULL,
    parcel_id integer,
    status_update_time timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    status_description text NOT NULL,
    updated_by_user_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.parcel_history OWNER TO bblogistic_user;

--
-- Name: parcel_history_id_seq; Type: SEQUENCE; Schema: public; Owner: bblogistic_user
--

CREATE SEQUENCE public.parcel_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.parcel_history_id_seq OWNER TO bblogistic_user;

--
-- Name: parcel_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: bblogistic_user
--

ALTER SEQUENCE public.parcel_history_id_seq OWNED BY public.parcel_history.id;


--
-- Name: parcel_images; Type: TABLE; Schema: public; Owner: bblogistic_user
--

CREATE TABLE public.parcel_images (
    id integer NOT NULL,
    parcel_id integer,
    image_path character varying(255) NOT NULL,
    uploaded_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.parcel_images OWNER TO bblogistic_user;

--
-- Name: parcel_images_id_seq; Type: SEQUENCE; Schema: public; Owner: bblogistic_user
--

CREATE SEQUENCE public.parcel_images_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.parcel_images_id_seq OWNER TO bblogistic_user;

--
-- Name: parcel_images_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: bblogistic_user
--

ALTER SEQUENCE public.parcel_images_id_seq OWNED BY public.parcel_images.id;


--
-- Name: parcels; Type: TABLE; Schema: public; Owner: bblogistic_user
--

CREATE TABLE public.parcels (
    id integer NOT NULL,
    tracking_number character varying(255) NOT NULL,
    sender_name character varying(255),
    receiver_name character varying(255),
    receiver_phone character varying(20),
    lao_delivery_address text,
    item_description text,
    weight numeric(10,2),
    size character varying(255),
    item_value numeric(10,2),
    shipping_cost_th_lao numeric(10,2),
    current_status character varying(255) DEFAULT 'ถึงลาวแล้ว'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.parcels OWNER TO bblogistic_user;

--
-- Name: parcels_id_seq; Type: SEQUENCE; Schema: public; Owner: bblogistic_user
--

CREATE SEQUENCE public.parcels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.parcels_id_seq OWNER TO bblogistic_user;

--
-- Name: parcels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: bblogistic_user
--

ALTER SEQUENCE public.parcels_id_seq OWNED BY public.parcels.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: bblogistic_user
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO bblogistic_user;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: bblogistic_user
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO bblogistic_user;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: bblogistic_user
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: parcel_history id; Type: DEFAULT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_history ALTER COLUMN id SET DEFAULT nextval('public.parcel_history_id_seq'::regclass);


--
-- Name: parcel_images id; Type: DEFAULT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_images ALTER COLUMN id SET DEFAULT nextval('public.parcel_images_id_seq'::regclass);


--
-- Name: parcels id; Type: DEFAULT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcels ALTER COLUMN id SET DEFAULT nextval('public.parcels_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: parcel_history; Type: TABLE DATA; Schema: public; Owner: bblogistic_user
--

COPY public.parcel_history (id, parcel_id, status_update_time, status_description, updated_by_user_id, created_at) FROM stdin;
1	1	2025-08-05 14:13:18.769886+07	พัสดุออกจากกรุงเทพฯ	1	2025-08-05 14:13:18.769886+07
2	1	2025-08-05 14:13:18.769886+07	พัสดุกำลังขนส่งไปเวียงจันทน์	2	2025-08-05 14:13:18.769886+07
3	2	2025-08-05 14:13:18.769886+07	พัสดุถึงลาวแล้ว	2	2025-08-05 14:13:18.769886+07
4	3	2025-08-05 14:13:18.769886+07	รอผู้รับมารับของ	2	2025-08-05 14:13:18.769886+07
5	4	2025-08-05 14:13:18.769886+07	พัสดุจัดส่งเรียบร้อยแล้ว	1	2025-08-05 14:13:18.769886+07
\.


--
-- Data for Name: parcel_images; Type: TABLE DATA; Schema: public; Owner: bblogistic_user
--

COPY public.parcel_images (id, parcel_id, image_path, uploaded_at) FROM stdin;
1	1	/images/parcels/TH123456789_1.jpg	2025-08-05 14:13:12.384972+07
2	2	/images/parcels/TH987654321_1.jpg	2025-08-05 14:13:12.384972+07
3	3	/images/parcels/TH555666777_1.jpg	2025-08-05 14:13:12.384972+07
4	4	/images/parcels/TH888999000_1.jpg	2025-08-05 14:13:12.384972+07
5	5	uploads/1754386607308.png	2025-08-05 16:36:47.335351+07
\.


--
-- Data for Name: parcels; Type: TABLE DATA; Schema: public; Owner: bblogistic_user
--

COPY public.parcels (id, tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao, current_status, created_at, updated_at) FROM stdin;
1	TH123456789	Somsak	Chantha	02011112222	Vientiane, Laos	Books	2.50	Medium	120000.00	20000.00	อยู่ระหว่างขนส่ง	2025-08-05 14:12:46.889793+07	2025-08-05 14:12:46.889793+07
2	TH987654321	Nok	Bounmee	02033334444	Luang Prabang, Laos	Clothes	1.20	Small	80000.00	15000.00	ถึงลาวแล้ว	2025-08-05 14:12:46.889793+07	2025-08-05 14:12:46.889793+07
3	TH555666777	Kai	Vilayphone	02055556666	Pakse, Laos	Electronics	4.00	Large	350000.00	40000.00	รอรับสินค้า	2025-08-05 14:12:46.889793+07	2025-08-05 14:12:46.889793+07
4	TH888999000	Mek	Sengdeuane	02077778888	Savannakhet, Laos	Shoes	1.50	Medium	100000.00	18000.00	จัดส่งเรียบร้อย	2025-08-05 14:12:46.889793+07	2025-08-05 14:12:46.889793+07
5	boy888	ເຕ້	ບອຍ	1234	syhom	humprm	1.53	56cm	20.00	50.00		2025-08-05 16:36:16.504666+07	2025-08-05 16:36:47.282093+07
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: bblogistic_user
--

COPY public.users (id, username, password_hash, role, created_at, updated_at) FROM stdin;
2	laostaff	$2b$10$UfrqAzAVPGIem9NOnqIjweqjlbVKFb6b6kXUJ39OfRtfEJP9hOYyG	lao_staff	2025-08-05 14:12:42.486011+07	2025-08-05 14:12:42.486011+07
1	admin	$2b$10$UfrqAzAVPGIem9NOnqIjweqjlbVKFb6b6kXUJ39OfRtfEJP9hOYyG	admin	2025-08-05 14:12:42.486011+07	2025-08-05 14:12:42.486011+07
3	newadmin	$2b$10$4T5n5wqpk8ZqMRK3dfRfNe38y7EXgRrBeE5uk7FLl7bHhkWDOwLt6	admin	2025-08-05 16:25:50.941467+07	2025-08-05 16:25:50.941467+07
\.


--
-- Name: parcel_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: bblogistic_user
--

SELECT pg_catalog.setval('public.parcel_history_id_seq', 5, true);


--
-- Name: parcel_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: bblogistic_user
--

SELECT pg_catalog.setval('public.parcel_images_id_seq', 5, true);


--
-- Name: parcels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: bblogistic_user
--

SELECT pg_catalog.setval('public.parcels_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: bblogistic_user
--

SELECT pg_catalog.setval('public.users_id_seq', 3, true);


--
-- Name: parcel_history parcel_history_pkey; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_history
    ADD CONSTRAINT parcel_history_pkey PRIMARY KEY (id);


--
-- Name: parcel_images parcel_images_pkey; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_images
    ADD CONSTRAINT parcel_images_pkey PRIMARY KEY (id);


--
-- Name: parcels parcels_pkey; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcels
    ADD CONSTRAINT parcels_pkey PRIMARY KEY (id);


--
-- Name: parcels parcels_tracking_number_key; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcels
    ADD CONSTRAINT parcels_tracking_number_key UNIQUE (tracking_number);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: parcel_history parcel_history_parcel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_history
    ADD CONSTRAINT parcel_history_parcel_id_fkey FOREIGN KEY (parcel_id) REFERENCES public.parcels(id) ON DELETE CASCADE;


--
-- Name: parcel_history parcel_history_updated_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_history
    ADD CONSTRAINT parcel_history_updated_by_user_id_fkey FOREIGN KEY (updated_by_user_id) REFERENCES public.users(id);


--
-- Name: parcel_images parcel_images_parcel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: bblogistic_user
--

ALTER TABLE ONLY public.parcel_images
    ADD CONSTRAINT parcel_images_parcel_id_fkey FOREIGN KEY (parcel_id) REFERENCES public.parcels(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: aphilack
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;
GRANT ALL ON SCHEMA public TO PUBLIC;


--
-- PostgreSQL database dump complete
--

