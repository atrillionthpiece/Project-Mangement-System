class ApiResponse{
    constructor(statuscode, data, message="success"){
        this.statuscode= statuscode,
        this.data=data,
        this.meassage=message,
        this.success= statuscode<400
    }
}

export default ApiResponse;