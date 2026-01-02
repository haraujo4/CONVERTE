class Gif {
    constructor({ id, filename, path, url, uploaderId, uploader }) {
        this.id = id;
        this.filename = filename;
        this.path = path;
        this.url = url;
        this.uploaderId = uploaderId;
        this.uploader = uploader;
    }
}

class GifRepository {
    async create(gif) { throw new Error('Method not implemented'); }
    async findAll() { throw new Error('Method not implemented'); }
}

class UploadGifUseCase {
    constructor(gifRepository) {
        this.gifRepository = gifRepository;
    }
    async execute(data) {
        const gif = new Gif(data);
        return await this.gifRepository.create(gif);
    }
}

class ListGifsUseCase {
    constructor(gifRepository) {
        this.gifRepository = gifRepository;
    }
    async execute() {
        return await this.gifRepository.findAll();
    }
}

module.exports = { Gif, GifRepository, UploadGifUseCase, ListGifsUseCase };
