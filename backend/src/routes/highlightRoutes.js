import express from 'express';
import { createHighlight, getHighlightsByPdf, deleteHighlight, updateHighlightNote, searchHighlights } from '../controllers/highlightController.js';
import protect from '../middleware/authMiddleware.js';

const hl = express.Router();

hl.route('/')
    .post(protect, createHighlight);

hl.route('/:pdfId')
    .get(protect, getHighlightsByPdf);

hl.route('/search/:pdfId')
    .get(protect, searchHighlights);

hl.route('/:id')
    .put(protect, updateHighlightNote)
    .delete(protect, deleteHighlight);

export default hl;