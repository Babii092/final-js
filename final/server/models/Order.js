import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
  
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    
  
    guestInfo: {
      fullName: {
        type: String,
        trim: true
      },
      email: {
        type: String,
        lowercase: true,
        trim: true
      },
      phone: {
        type: String,
        trim: true
      },
      address: {
        type: String,
        trim: true
      }
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        price: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],
    
   
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    
    
    status: {
      type: String,
      enum: ['new', 'confirmed', 'assembled', 'shipped', 'delivered', 'cancelled', 'deleted'],
      default: 'new'
    },
    
    
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Коментар має бути не більше 500 символів']
    },
    
   
    deletedAt: {
      type: Date,
      default: null
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);


OrderSchema.statics.findActive = function() {
  return this.find({ deletedAt: null });
};


OrderSchema.virtual('isDeleted').get(function () {
  return this.deletedAt !== null;
});

const Order = mongoose.model('Order', OrderSchema);

export default Order;
