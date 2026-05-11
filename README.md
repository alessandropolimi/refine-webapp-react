PROJECT: Trust Building in Users’ Interaction with Vision-Language Models
Interactive Survey Platform with Graph-Based Evaluation

This project consists of a web-based interactive survey platform designed to analyze how users build trust when interacting with Vision-Language Models (VLMs).
The system combines traditional survey methodologies with multimedia content (videos) and interactive graph-based elements, allowing users to provide structured feedback across multiple stages.

The application is implemented as a full-stack web system, with a clear separation between frontend, backend, and database layers.

General Architecture Overview

The platform follows a client–server architecture, structured into three main components:

Frontend: A Single Page Application (SPA) developed with React.

Backend: A PHP-based REST API hosted using XAMPP.

Database: A relational MySQL / MariaDB database for persistent storage.

Each component is developed independently and communicates through HTTP requests using JSON as the data exchange format.

Frontend Architecture (React)

The frontend is responsible for all user interaction, navigation, and visual presentation.
It is implemented as a state-driven React application, where navigation is handled internally without full page reloads.

Main Responsibilities

User authentication (login and registration)

Survey navigation and progress tracking

Video playback and multi-step questionnaires

Collection of quantitative ratings and qualitative comments

Interaction with graph-based components

Communication with the backend API

Core Components

App.jsx
Acts as the main controller of the application. It manages:

Global application state

Current screen navigation (login, register, dashboard, survey, results)

User and survey identifiers

LoginScreen / RegisterScreen
Handle user authentication and the collection of demographic data.

DashboardScreen
Displays the list of surveys associated with the user and allows:

Creation of a new survey

Continuation of unfinished surveys

Access to completed surveys

QuestionPage
Core component of the survey logic. It:

Displays videos associated with each step

Manages multi-page questions per video

Collects Likert-scale ratings and free-text comments

Handles “Back” and “Continue” navigation while preserving user input

FinalScreen / ResultsScreen
Provide feedback upon survey completion and display stored results.

State Management

The frontend relies on React hooks (useState, useEffect, useMemo) to:

Track user progress within a survey

Preserve answers while navigating between steps

Synchronize frontend state with backend data when resuming surveys

Backend Architecture (PHP REST API)

Backend API Structure (/api)

The backend of the application is implemented as a PHP-based REST API, hosted using XAMPP.
Each PHP file inside the /api directory represents a single endpoint, responsible for a specific action.
The frontend (React) communicates with these endpoints via HTTP requests, using JSON as the data exchange format.

Available API Endpoints

login.php
Authenticates a user and validates login credentials.

register.php
Creates a new user and stores demographic information.

update_user.php
Updates user profile data when modifications are required.

create_survey.php
Creates a new survey session and returns its unique survey_id.

get_surveys.php
Retrieves all surveys associated with a given user (used in the dashboard).

get_survey_progress.php
Returns the current progress of an unfinished survey, allowing users to continue where they left off.

save_answer.php
Stores survey answers (ratings and textual comments) step by step.

get_answer.php
Retrieves stored answers for a specific survey step (e.g. when navigating backwards or resuming).

get_all_answer.php
Retrieves all answers associated with a complete survey session (used for results or analysis).

save_graph_edit.php
Stores user interactions and modifications performed in the graph editor.

get_graph_edits.php
Retrieves stored graph edits in order to reconstruct the graph state for a survey and video.

get_assets.php
Provides metadata or references to assets used in the application (videos, images, or graph-related data).

upload.php
Handles file uploads from the frontend.

uploads/
Directory used to store uploaded files on the server.

Design Notes

Each endpoint has a single responsibility, improving modularity and maintainability.

The API follows a stateless REST approach, with no server-side view rendering.

Data is exchanged exclusively in JSON format.

The structure allows easy extension for future survey steps, assets, or interaction types.
Graph Visualization and Graph Editor Component

A key feature of the platform is the integration of interactive graphs that complement the video-based survey experience.

The Graph Editor is implemented as a dedicated React component within the frontend. Its responsibilities include:

Rendering graph structures associated with specific videos

Allowing users to interact with and modify graph elements

Tracking and recording user modifications during the survey

Instead of storing full graph snapshots, the system records only the graph edits performed by the user.
This design choice allows:

Efficient data storage

Precise analysis of how users modify or interpret graph information

Easy reconstruction of user interactions during post-survey analysis

The communication flow is as follows:

Graph Editor (React)
   ↓
save_graph_edit.php
   ↓
Database
   ↓
get_graph_edits.php


This ensures full synchronization between user interaction and stored data.

Database Design

The database is designed to be flexible and scalable, supporting an arbitrary number of surveys, steps, and answers per user.

Conceptual Structure

Users table
Stores authentication credentials and demographic information.

Surveys table
Contains one record per survey session, linked to a specific user.

Survey answers table(s)
Store ratings and comments for each survey step and video, allowing partial completion.

Graph edits table
Stores user interactions with graph elements, enabling later analysis of behavioral patterns.

The relational design ensures data integrity while remaining adaptable to changes in survey structure.

Frontend–Backend Communication

The frontend communicates with the backend via HTTP requests, exchanging data in JSON format.

Typical Data Flow

User logs in → frontend sends credentials to the backend

Backend validates the user → returns authentication status

User starts a survey → backend creates a new survey entry

During the survey:

Answers and graph edits are sent step-by-step

Backend stores all data persistently

If the user exits and returns later:

Backend provides saved progress

Frontend resumes from the correct step

This approach ensures robustness and prevents data loss.

Design Philosophy

The project emphasizes:

Modularity: clear separation of frontend, backend, and data layers

Scalability: easy addition of new videos, steps, or questions

Usability: smooth navigation and state preservation

Research-oriented data collection: structured storage suitable for quantitative and qualitative analysis

Conclusion

This platform provides a structured and extensible solution for studying trust in Vision-Language Models through interactive surveys.
By combining a React-based frontend, a PHP REST API backend, and a flexible database design, the system successfully bridges user experience design with experimental research requirements.
