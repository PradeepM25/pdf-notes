// imports 
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import PDF from '../models/PDF.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import { request } from 'express';

// multer setup for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// helper function to upload a file stream to cloudinary 
const streamUpload = (req) => {
    return new Promise((resolve, reject) => {
        // We add resource_type: 'raw' to be explicit
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'pdf-annotator', resource_type: 'raw' },
            (error, result) => {
                // THE FIX: Always check for the error object first.
                // If an error exists, reject the promise immediately.
                if(error) 
                    return reject(error);
                resolve(result);
            }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
    });
};


// @desc    Upload a new PDF
// @route   POST /api/pdfs/upload
// @access  Private
// src/controllers/pdfController.js

const uploadPDF = async (req, res) => {
    try {
        if(!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }
        const result = await streamUpload(req);
        const fileId = result.public_id;
        const fileVersion = result.version; 

        const pdf = await PDF.create({
            user: req.user._id,
            uuid: fileId,
            fileName: req.file.originalname,
            version: fileVersion,
        });

        res.status(201).json({ uuid: pdf.uuid });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during upload.' });
    }
}